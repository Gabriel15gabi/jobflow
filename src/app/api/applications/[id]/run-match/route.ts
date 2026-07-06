import { NextResponse } from "next/server";
import { requireUser } from "@/lib/session-guard";
import { connectDB } from "@/lib/db";
import ApplicationModel from "@/models/Application";
import JobPostingModel from "@/models/JobPosting";
import UserModel from "@/models/User";
import { computeMatch } from "@/lib/ai/matching";

export async function POST(_request: Request, ctx: RouteContext<"/api/applications/[id]/run-match">) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  await connectDB();

  const application = await ApplicationModel.findOne({ _id: id, user: user.id });
  if (!application) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const jobPosting = await JobPostingModel.findById(application.jobPosting);
  const dbUser = await UserModel.findById(user.id);

  const match = computeMatch(dbUser?.profile?.skills ?? [], jobPosting?.description ?? "");
  application.match = match;
  await application.save();

  return NextResponse.json({ match });
}
