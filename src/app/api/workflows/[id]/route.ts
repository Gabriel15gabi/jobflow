import { NextResponse } from "next/server";
import { requireUser } from "@/lib/session-guard";
import { connectDB } from "@/lib/db";
import WorkflowModel from "@/models/Workflow";
import { workflowSchema } from "@/lib/validations/workflow";

export async function PATCH(request: Request, ctx: RouteContext<"/api/workflows/[id]">) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const body = await request.json();

  await connectDB();
  const workflow = await WorkflowModel.findOne({ _id: id, user: user.id });
  if (!workflow) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (typeof body.active === "boolean" && Object.keys(body).length === 1) {
    workflow.active = body.active;
    await workflow.save();
    return NextResponse.json({ workflow });
  }

  const parsed = workflowSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  workflow.set(parsed.data);
  await workflow.save();
  return NextResponse.json({ workflow });
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/workflows/[id]">) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  await connectDB();
  const result = await WorkflowModel.deleteOne({ _id: id, user: user.id });
  if (result.deletedCount === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ success: true });
}
