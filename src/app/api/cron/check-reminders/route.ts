import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import ApplicationModel from "@/models/Application";
import { triggerAutomations } from "@/lib/automation/engine";

/**
 * Hit daily by Vercel Cron (see vercel.json). This is the one part of the
 * automation engine that runs for real on a schedule, independent of the app
 * being open — everything else (matching, cover letters) is simulated.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const dueApplications = await ApplicationModel.find({ reminderDate: { $lte: new Date() } });

  let processed = 0;
  for (const application of dueApplications) {
    await triggerAutomations({
      userId: application.user.toString(),
      triggerType: "reminder_due",
      applicationId: application._id.toString(),
    });
    application.reminderDate = undefined;
    await application.save();
    processed += 1;
  }

  return NextResponse.json({ processed });
}
