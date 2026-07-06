import { NextResponse } from "next/server";
import { requireUser } from "@/lib/session-guard";
import { connectDB } from "@/lib/db";
import WorkflowModel from "@/models/Workflow";
import ApplicationModel from "@/models/Application";
import { runWorkflow } from "@/lib/automation/engine";

export async function POST(request: Request, ctx: RouteContext<"/api/workflows/[id]/run">) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const body = await request.json().catch(() => ({}));
  const applicationId = body.applicationId as string | undefined;

  await connectDB();

  const workflow = await WorkflowModel.findOne({ _id: id, user: user.id });
  if (!workflow) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (applicationId) {
    const owns = await ApplicationModel.exists({ _id: applicationId, user: user.id });
    if (!owns) return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }

  const run = await runWorkflow(id, {
    userId: user.id,
    applicationId,
    triggeredBy: "manual",
  });

  return NextResponse.json({ run });
}
