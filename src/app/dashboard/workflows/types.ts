export type TriggerType = "application_created" | "status_changed" | "reminder_due" | "manual";
export type StepType =
  | "run_ai_match"
  | "generate_cover_letter"
  | "create_reminder"
  | "send_notification"
  | "change_status";

export type WorkflowStep = {
  type: StepType;
  config: Record<string, unknown>;
};

export type WorkflowDoc = {
  _id: string;
  name: string;
  description: string;
  trigger: { type: TriggerType; config: Record<string, unknown> };
  steps: WorkflowStep[];
  active: boolean;
  createdAt: string;
};

export type AutomationRunDoc = {
  _id: string;
  workflow: { _id: string; name: string } | string;
  triggeredBy: string;
  status: "success" | "failed" | "partial";
  steps: {
    type: string;
    status: "success" | "failed" | "skipped";
    output: Record<string, unknown>;
    error?: string;
  }[];
  createdAt: string;
};
