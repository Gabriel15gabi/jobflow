import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import UserModel from "../src/models/User";
import JobPostingModel from "../src/models/JobPosting";
import ApplicationModel from "../src/models/Application";
import WorkflowModel from "../src/models/Workflow";
import { computeMatch } from "../src/lib/ai/matching";
import { generateCoverLetterDraft } from "../src/lib/ai/coverLetter";
import { triggerAutomations } from "../src/lib/automation/engine";

const DEMO_EMAIL = "demo@jobflow.ai";
const DEMO_PASSWORD = "demo1234";

const SAMPLE_JOBS = [
  {
    title: "Frontend Developer (React)",
    company: "Nimbus Labs",
    location: "Madrid / Remoto",
    remote: true,
    salaryRange: "32.000€ - 40.000€",
    description:
      "Buscamos Frontend Developer con experiencia en React, TypeScript, Tailwind y buenas prácticas de testing (Jest). Se valora conocimiento de Next.js y trabajo en equipo ágil (Scrum).",
    status: "interview" as const,
  },
  {
    title: "Full Stack Engineer",
    company: "Northbeam",
    location: "Barcelona",
    remote: false,
    salaryRange: "35.000€ - 45.000€",
    description:
      "Full Stack Engineer para trabajar con Node.js, Express, MongoDB y React. Nice to have: Docker, AWS, GraphQL y experiencia con CI/CD.",
    status: "applied" as const,
  },
  {
    title: "Junior Backend Developer",
    company: "Vela Software",
    location: "Remoto",
    remote: true,
    salaryRange: "24.000€ - 28.000€",
    description:
      "Puesto junior para trabajar con Python, Django y PostgreSQL. Se requiere conocimiento básico de Linux y Git. Valorable Docker y testing.",
    status: "wishlist" as const,
  },
  {
    title: "Senior Frontend Engineer",
    company: "Orbital",
    location: "Remoto (EU)",
    remote: true,
    salaryRange: "50.000€ - 65.000€",
    description:
      "Senior Frontend Engineer: React, TypeScript, Next.js, GraphQL, testing con Cypress/Playwright, mentoría de equipo y liderazgo técnico.",
    status: "offer" as const,
  },
  {
    title: "Soporte IT",
    company: "Comercial Delta",
    location: "Valencia",
    remote: false,
    salaryRange: "20.000€ - 22.000€",
    description:
      "Soporte técnico presencial, gestión de incidencias, redes básicas y atención al cliente. No requiere experiencia en desarrollo de software.",
    status: "rejected" as const,
  },
];

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI no está definido. Copia .env.local.example a .env.local y complétalo.");
  }

  await mongoose.connect(uri);
  console.log("Conectado a MongoDB");

  const existing = await UserModel.findOne({ email: DEMO_EMAIL });
  if (existing) {
    const userId = existing._id;
    await Promise.all([
      ApplicationModel.deleteMany({ user: userId }),
      JobPostingModel.deleteMany({ user: userId }),
      WorkflowModel.deleteMany({ user: userId }),
      mongoose.connection.collection("automationruns").deleteMany({ user: userId }),
      mongoose.connection.collection("notifications").deleteMany({ user: userId }),
    ]);
    await UserModel.deleteOne({ _id: userId });
    console.log("Datos demo anteriores eliminados.");
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const user = await UserModel.create({
    name: "Gabriel Demo",
    email: DEMO_EMAIL,
    passwordHash,
    role: "user",
    profile: {
      headline: "Frontend Developer en transición a Full Stack",
      yearsExperience: 2,
      skills: ["javascript", "typescript", "react", "next.js", "html", "css", "tailwind", "git"],
      rawCvText: "",
    },
  });
  console.log(`Usuario demo creado: ${user.email}`);

  for (const job of SAMPLE_JOBS) {
    const jobPosting = await JobPostingModel.create({
      user: user._id,
      title: job.title,
      company: job.company,
      description: job.description,
      location: job.location,
      remote: job.remote,
      salaryRange: job.salaryRange,
      url: "",
    });

    const match = computeMatch(user.profile?.skills ?? [], job.description);

    const application = await ApplicationModel.create({
      user: user._id,
      jobPosting: jobPosting._id,
      status: job.status,
      appliedDate: job.status === "wishlist" ? undefined : new Date(),
      match,
      timeline: [{ status: job.status, date: new Date(), note: "Importado en el seed de demo" }],
      reminderDate:
        job.status === "interview" ? new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) : undefined,
    });

    if (job.status === "offer" || job.status === "interview") {
      application.coverLetterDraft = generateCoverLetterDraft({
        candidateName: user.name,
        jobTitle: job.title,
        company: job.company,
        matchedSkills: match.matchedSkills,
        missingSkills: match.missingSkills,
        headline: user.profile?.headline ?? undefined,
      });
      await application.save();
    }
  }
  console.log(`${SAMPLE_JOBS.length} candidaturas de ejemplo creadas.`);

  const workflow1 = await WorkflowModel.create({
    user: user._id,
    name: "Auto-preparar candidatura nueva",
    description: "Calcula el match, genera la carta de presentación y avisa por notificación.",
    trigger: { type: "application_created", config: {} },
    steps: [
      { type: "run_ai_match", config: {} },
      { type: "generate_cover_letter", config: {} },
      {
        type: "send_notification",
        config: {
          title: "Nueva candidatura preparada",
          message: "La IA calculó el match y generó un borrador de carta.",
          channel: "in-app",
        },
      },
    ],
    active: true,
  });

  await WorkflowModel.create({
    user: user._id,
    name: "Seguimiento tras entrevista",
    description: "Cuando pasas a entrevista, crea un recordatorio de seguimiento en 2 días.",
    trigger: { type: "status_changed", config: { toStatus: "interview" } },
    steps: [
      { type: "create_reminder", config: { daysFromNow: 2 } },
      {
        type: "send_notification",
        config: {
          title: "Recordatorio programado",
          message: "Te avisaremos para hacer seguimiento tras la entrevista.",
          channel: "email",
        },
      },
    ],
    active: true,
  });
  console.log("2 workflows de ejemplo creados.");

  const firstApplication = await ApplicationModel.findOne({ user: user._id }).sort({ createdAt: 1 });
  if (firstApplication) {
    await triggerAutomations({
      userId: user._id.toString(),
      triggerType: "application_created",
      applicationId: firstApplication._id.toString(),
    });
    console.log("Automatización de ejemplo ejecutada para generar historial.");
  }

  await WorkflowModel.updateOne({ _id: workflow1._id }, { $set: { active: true } });

  console.log("\nListo. Credenciales de demo:");
  console.log(`  Email:    ${DEMO_EMAIL}`);
  console.log(`  Password: ${DEMO_PASSWORD}`);

  await mongoose.disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
