import { NextResponse } from "next/server";
import { requireUser } from "@/lib/session-guard";
import { connectDB } from "@/lib/db";
import ApplicationModel from "@/models/Application";
import JobPostingModel from "@/models/JobPosting";
import UserModel from "@/models/User";
import { createApplicationSchema } from "@/lib/validations/application";
import { computeMatch } from "@/lib/ai/matching";
import { triggerAutomations } from "@/lib/automation/engine";

export async function GET() {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const applications = await ApplicationModel.find({ user: user.id })
    .populate("jobPosting")
    .sort({ updatedAt: -1 })
    .lean();

  return NextResponse.json({ applications });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = createApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  await connectDB();

  const { title, company, description, url, location, remote, salaryRange, notes } = parsed.data;

  const jobPosting = await JobPostingModel.create({
    user: user.id,
    title,
    company,
    description,
    url,
    location,
    remote,
    salaryRange,
  });

  const dbUser = await UserModel.findById(user.id);
  const match = computeMatch(dbUser?.profile?.skills ?? [], description);

  const application = await ApplicationModel.create({
    user: user.id,
    jobPosting: jobPosting._id,
    status: "wishlist",
    notes,
    match,
    timeline: [{ status: "wishlist", date: new Date(), note: "Candidatura creada" }],
  });

  await triggerAutomations({
    userId: user.id,
    triggerType: "application_created",
    applicationId: application._id.toString(),
  });

  const populated = await ApplicationModel.findById(application._id).populate("jobPosting").lean();

  return NextResponse.json({ application: populated }, { status: 201 });
}
