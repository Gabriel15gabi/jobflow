import { Types } from "mongoose";
import ApplicationModel from "@/models/Application";
import JobPostingModel from "@/models/JobPosting";
import UserModel from "@/models/User";
import WorkflowModel from "@/models/Workflow";
import AutomationRunModel from "@/models/AutomationRun";
import NotificationModel from "@/models/Notification";
import { computeMatch } from "@/lib/ai/matching";
import { generateCoverLetterDraft } from "@/lib/ai/coverLetter";
import { APPLICATION_STATUSES } from "@/models/Application";

export type TriggerType = "application_created" | "status_changed" | "reminder_due" | "manual";

type RunContext = {
  userId: string;
  applicationId?: string;
  triggeredBy: string;
};

type StepOutcome = {
  type: string;
  status: "success" | "failed" | "skipped";
  output: Record<string, unknown>;
  error?: string;
};

/**
 * Executes every step of a workflow in order against the given application.
 * Steps never throw out of this function — failures are captured per-step so
 * one broken step doesn't stop the rest of the automation from running.
 */
export async function runWorkflow(workflowId: string, context: RunContext) {
  const workflow = await WorkflowModel.findById(workflowId);
  if (!workflow || !workflow.active) return null;

  const application = context.applicationId
    ? await ApplicationModel.findById(context.applicationId)
    : null;

  const jobPosting = application ? await JobPostingModel.findById(application.jobPosting) : null;
  const user = await UserModel.findById(context.userId);

  const stepResults: StepOutcome[] = [];

  for (const step of workflow.steps) {
    try {
      const output = await executeStep(step.type, step.config as Record<string, unknown>, {
        application,
        jobPosting,
        user,
      });
      stepResults.push({ type: step.type, status: "success", output: output ?? {} });
    } catch (error) {
      stepResults.push({
        type: step.type,
        status: "failed",
        output: {},
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  if (application) {
    await application.save();
  }

  const hasFailure = stepResults.some((step) => step.status === "failed");
  const allFailed = stepResults.every((step) => step.status === "failed");

  const run = await AutomationRunModel.create({
    user: context.userId,
    workflow: workflow._id,
    application: application?._id,
    triggeredBy: context.triggeredBy,
    status: allFailed ? "failed" : hasFailure ? "partial" : "success",
    steps: stepResults.map((step) => ({
      type: step.type,
      status: step.status,
      output: step.output,
      error: step.error,
      startedAt: new Date(),
      finishedAt: new Date(),
    })),
  });

  return run;
}

type StepDeps = {
  application: InstanceType<typeof ApplicationModel> | null;
  jobPosting: InstanceType<typeof JobPostingModel> | null;
  user: InstanceType<typeof UserModel> | null;
};

async function executeStep(
  type: string,
  config: Record<string, unknown>,
  { application, jobPosting, user }: StepDeps
): Promise<Record<string, unknown>> {
  switch (type) {
    case "run_ai_match": {
      if (!application || !jobPosting) throw new Error("Falta la candidatura u oferta asociada.");
      const profileSkills = user?.profile?.skills ?? [];
      const result = computeMatch(profileSkills, jobPosting.description ?? "");
      application.match = result;
      return { score: result.score, matchedSkills: result.matchedSkills.length };
    }

    case "generate_cover_letter": {
      if (!application || !jobPosting || !user) throw new Error("Faltan datos para generar la carta.");
      const draft = generateCoverLetterDraft({
        candidateName: user.name,
        jobTitle: jobPosting.title,
        company: jobPosting.company,
        matchedSkills: application.match?.matchedSkills ?? [],
        missingSkills: application.match?.missingSkills ?? [],
        headline: user.profile?.headline ?? undefined,
      });
      application.coverLetterDraft = draft;
      return { length: draft.length };
    }

    case "create_reminder": {
      if (!application) throw new Error("Falta la candidatura asociada.");
      const daysFromNow = Number(config.daysFromNow ?? 3);
      const reminderDate = new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000);
      application.reminderDate = reminderDate;
      return { reminderDate: reminderDate.toISOString() };
    }

    case "change_status": {
      if (!application) throw new Error("Falta la candidatura asociada.");
      const nextStatus = String(config.status ?? "");
      if (!APPLICATION_STATUSES.includes(nextStatus as (typeof APPLICATION_STATUSES)[number])) {
        throw new Error(`Estado de destino inválido: ${nextStatus}`);
      }
      application.status = nextStatus as (typeof APPLICATION_STATUSES)[number];
      application.timeline.push({ status: nextStatus, date: new Date(), note: "Cambiado por automatización" } as never);
      return { status: nextStatus };
    }

    case "send_notification": {
      if (!user) throw new Error("Falta el usuario destinatario.");
      const title = String(config.title ?? "Notificación de automatización");
      const message = String(config.message ?? "Tu workflow se ha ejecutado.");
      const channel = config.channel === "email" ? "email_simulated" : "automation";
      const notification = await NotificationModel.create({
        user: user._id,
        type: channel,
        title,
        message,
        relatedApplication: application?._id,
      });
      return { notificationId: notification._id.toString() };
    }

    default:
      throw new Error(`Tipo de paso desconocido: ${type}`);
  }
}

/**
 * Finds all active workflows for a user matching a trigger type (and, for
 * status_changed triggers, a specific target status) and runs each in turn.
 */
export async function triggerAutomations(options: {
  userId: string;
  triggerType: TriggerType;
  applicationId?: string;
  toStatus?: string;
}) {
  const { userId, triggerType, applicationId, toStatus } = options;

  const workflows = await WorkflowModel.find({
    user: new Types.ObjectId(userId),
    active: true,
    "trigger.type": triggerType,
  });

  const relevant = workflows.filter((workflow) => {
    if (triggerType !== "status_changed") return true;
    const configured = (workflow.trigger.config as Record<string, unknown> | undefined)?.toStatus;
    return !configured || configured === toStatus;
  });

  const runs = [];
  for (const workflow of relevant) {
    const run = await runWorkflow(workflow._id.toString(), {
      userId,
      applicationId,
      triggeredBy: triggerType,
    });
    if (run) runs.push(run);
  }

  return runs;
}
