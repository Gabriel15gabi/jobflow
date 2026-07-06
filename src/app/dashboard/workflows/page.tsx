import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import WorkflowModel from "@/models/Workflow";
import ApplicationModel from "@/models/Application";
import AutomationRunModel from "@/models/AutomationRun";
import { WorkflowsClient } from "./WorkflowsClient";

export default async function WorkflowsPage() {
  const session = await auth();
  await connectDB();

  const [workflows, applications, runs] = await Promise.all([
    WorkflowModel.find({ user: session!.user.id }).sort({ createdAt: -1 }).lean(),
    ApplicationModel.find({ user: session!.user.id }).populate("jobPosting").lean(),
    AutomationRunModel.find({ user: session!.user.id })
      .populate("workflow", "name")
      .sort({ createdAt: -1 })
      .limit(50)
      .lean(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Automatizaciones</h1>
        <p className="mt-1 text-sm text-muted">
          Crea workflows tipo Make/Zapier: un disparador + una cadena de acciones.
        </p>
      </div>

      <WorkflowsClient
        initialWorkflows={JSON.parse(JSON.stringify(workflows))}
        applications={JSON.parse(JSON.stringify(applications))}
        initialRuns={JSON.parse(JSON.stringify(runs))}
      />
    </div>
  );
}
