import { NextResponse } from "next/server";
import { requireUser } from "@/lib/session-guard";
import { connectDB } from "@/lib/db";
import ApplicationModel from "@/models/Application";
import JobPostingModel from "@/models/JobPosting";
import UserModel from "@/models/User";
import { generateCoverLetterDraft } from "@/lib/ai/coverLetter";

export async function POST(
  _request: Request,
  ctx: RouteContext<"/api/applications/[id]/generate-cover-letter">
) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  await connectDB();

  const application = await ApplicationModel.findOne({ _id: id, user: user.id });
  if (!application) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const jobPosting = await JobPostingModel.findById(application.jobPosting);
  const dbUser = await UserModel.findById(user.id);
  if (!jobPosting || !dbUser) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const draft = generateCoverLetterDraft({
    candidateName: dbUser.name,
    jobTitle: jobPosting.title,
    company: jobPosting.company,
    matchedSkills: application.match?.matchedSkills ?? [],
    missingSkills: application.match?.missingSkills ?? [],
    headline: dbUser.profile?.headline ?? undefined,
  });

  application.coverLetterDraft = draft;
  await application.save();

  return NextResponse.json({ coverLetterDraft: draft });
}
