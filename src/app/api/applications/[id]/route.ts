import { NextResponse } from "next/server";
import { requireUser } from "@/lib/session-guard";
import { connectDB } from "@/lib/db";
import ApplicationModel from "@/models/Application";
import { updateApplicationSchema } from "@/lib/validations/application";
import { triggerAutomations } from "@/lib/automation/engine";

export async function PATCH(request: Request, ctx: RouteContext<"/api/applications/[id]">) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const body = await request.json();
  const parsed = updateApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  await connectDB();
  const application = await ApplicationModel.findOne({ _id: id, user: user.id });
  if (!application) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { status, notes, reminderDate } = parsed.data;
  const statusChanged = status && status !== application.status;

  if (status) {
    application.status = status;
    application.timeline.push({ status, date: new Date(), note: "Actualizado manualmente" } as never);
    if (status === "applied" && !application.appliedDate) {
      application.appliedDate = new Date();
    }
  }
  if (notes !== undefined) application.notes = notes;
  if (reminderDate !== undefined) application.reminderDate = new Date(reminderDate);

  await application.save();

  if (statusChanged) {
    await triggerAutomations({
      userId: user.id,
      triggerType: "status_changed",
      applicationId: application._id.toString(),
      toStatus: status,
    });
  }

  const populated = await ApplicationModel.findById(application._id).populate("jobPosting").lean();
  return NextResponse.json({ application: populated });
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/applications/[id]">) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  await connectDB();
  const result = await ApplicationModel.deleteOne({ _id: id, user: user.id });
  if (result.deletedCount === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
