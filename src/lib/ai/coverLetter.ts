export type CoverLetterInput = {
  candidateName: string;
  jobTitle: string;
  company: string;
  matchedSkills: string[];
  missingSkills: string[];
  headline?: string;
};

/**
 * Simulated AI content generation — deterministic templates, not a real LLM call.
 * See lib/ai/matching.ts for the equivalent note; swap this for a real prompt to
 * Claude/OpenAI when you're ready to make it "actually" generative.
 */
export function generateCoverLetterDraft(input: CoverLetterInput): string {
  const { candidateName, jobTitle, company, matchedSkills, headline } = input;
  const skillsLine =
    matchedSkills.slice(0, 4).join(", ") || "un perfil versátil orientado a resultados";

  return `Estimado equipo de ${company},

Escribo para postularme al puesto de ${jobTitle}. ${
    headline ? `Como ${headline}, ` : ""
  }he trabajado con ${skillsLine}, y creo que puedo aportar valor desde el primer día.

En mis proyectos más recientes me he enfocado en resolver problemas reales combinando buenas prácticas técnicas con una comunicación clara con el equipo. Me interesa especialmente ${company} porque busco un entorno donde pueda seguir creciendo mientras aporto en proyectos con impacto real.

Quedo a disposición para conversar sobre cómo puedo contribuir al equipo.

Un saludo,
${candidateName}`;
}
