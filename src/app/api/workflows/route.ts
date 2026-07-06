import { NextResponse } from "next/server";
import { requireUser } from "@/lib/session-guard";
import { connectDB } from "@/lib/db";
import WorkflowModel from "@/models/Workflow";
import { workflowSchema } from "@/lib/validations/workflow";

export async function GET() {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const workflows = await WorkflowModel.find({ user: user.id }).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ workflows });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = workflowSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  await connectDB();
  const workflow = await WorkflowModel.create({ ...parsed.data, user: user.id });
  return NextResponse.json({ workflow }, { status: 201 });
}
