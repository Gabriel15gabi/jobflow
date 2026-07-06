import { NextResponse } from "next/server";
import { requireUser } from "@/lib/session-guard";
import { connectDB } from "@/lib/db";
import AutomationRunModel from "@/models/AutomationRun";

export async function GET() {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const runs = await AutomationRunModel.find({ user: user.id })
    .populate("workflow", "name")
    .populate("application", "jobPosting")
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  return NextResponse.json({ runs });
}
