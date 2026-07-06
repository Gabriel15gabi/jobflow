import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import ApplicationModel from "@/models/Application";
import { KanbanBoard } from "./KanbanBoard";
import type { ApplicationWithPosting } from "./types";

export default async function DashboardPage() {
  const session = await auth();
  await connectDB();

  const applications = await ApplicationModel.find({ user: session!.user.id })
    .populate("jobPosting")
    .sort({ updatedAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Candidaturas</h1>
          <p className="mt-1 text-sm text-muted">
            Arrastra las tarjetas entre columnas para actualizar el estado.
          </p>
        </div>
      </div>

      <KanbanBoard initialApplications={JSON.parse(JSON.stringify(applications)) as ApplicationWithPosting[]} />
    </div>
  );
}
