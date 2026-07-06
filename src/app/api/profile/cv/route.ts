import { NextResponse } from "next/server";
import { requireUser } from "@/lib/session-guard";
import { connectDB } from "@/lib/db";
import UserModel from "@/models/User";
import { extractSkillsFromText } from "@/lib/ai/skills";

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await request.formData();
  const file = formData.get("cv");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Sube un archivo PDF en el campo 'cv'." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  let text = "";
  try {
    const { default: pdfParse } = await import("pdf-parse-fork");
    const parsed = await pdfParse(buffer);
    text = parsed.text;
  } catch {
    return NextResponse.json({ error: "No se pudo leer el PDF. ¿Es un PDF válido?" }, { status: 422 });
  }

  const detectedSkills = extractSkillsFromText(text);

  await connectDB();
  const dbUser = await UserModel.findById(user.id);
  if (!dbUser) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const mergedSkills = Array.from(new Set([...(dbUser.profile?.skills ?? []), ...detectedSkills]));
  dbUser.profile = {
    ...dbUser.profile,
    rawCvText: text.slice(0, 20000),
    skills: mergedSkills,
  };
  await dbUser.save();

  return NextResponse.json({ skills: mergedSkills, textLength: text.length });
}
