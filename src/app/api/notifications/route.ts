import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import NotificationModel from "@/models/Notification";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  const notifications = await NotificationModel.find({ user: session.user.id })
    .sort({ createdAt: -1 })
    .limit(30)
    .lean();

  return NextResponse.json({ notifications });
}

export async function PATCH() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectDB();
  await NotificationModel.updateMany({ user: session.user.id, read: false }, { read: true });

  return NextResponse.json({ success: true });
}
