import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/session-guard";
import { connectDB } from "@/lib/db";
import UserModel from "@/models/User";

const profileSchema = z.object({
  headline: z.string().optional(),
  yearsExperience: z.number().optional(),
  skills: z.array(z.string()).optional(),
});

export async function PATCH(request: Request) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  await connectDB();
  const dbUser = await UserModel.findById(user.id);
  if (!dbUser) return NextResponse.json({ error: "Not found" }, { status: 404 });

  dbUser.profile = { ...dbUser.profile, ...parsed.data };
  await dbUser.save();

  return NextResponse.json({ profile: dbUser.profile });
}
