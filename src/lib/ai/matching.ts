import { extractSkillsFromText } from "./skills";

export type MatchResult = {
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  summary: string;
  generatedAt: Date;
};

/**
 * Simulated AI matching engine.
 *
 * This is a deterministic keyword-overlap scorer, not a real LLM call — it exists so
 * the whole app runs for free with no API key. To swap in a real model, replace the
 * body of this function with a call to Claude/OpenAI, feeding it `profileSkills` and
 * `jobDescription` and asking for the same MatchResult shape back.
 */
export function computeMatch(profileSkills: string[], jobDescription: string): MatchResult {
  const normalizedProfile = new Set(profileSkills.map((skill) => skill.toLowerCase().trim()));
  const skillsInPosting = extractSkillsFromText(jobDescription);

  const matchedSkills = skillsInPosting.filter((skill) => normalizedProfile.has(skill));
  const missingSkills = skillsInPosting.filter((skill) => !normalizedProfile.has(skill));

  const total = matchedSkills.length + missingSkills.length;
  const score = total === 0 ? 50 : Math.round((matchedSkills.length / total) * 100);

  const summary = buildSummary(score, matchedSkills, missingSkills);

  return { score, matchedSkills, missingSkills, summary, generatedAt: new Date() };
}

function buildSummary(score: number, matched: string[], missing: string[]): string {
  const matchedPreview = matched.slice(0, 4).join(", ") || "ninguna habilidad clave detectada";
  const missingPreview = missing.slice(0, 3).join(", ");

  if (score >= 75) {
    return `Match fuerte (${score}%). Tu perfil cubre ${matched.length} de ${
      matched.length + missing.length
    } competencias detectadas en la oferta, incluyendo ${matchedPreview}. ${
      missing.length > 0 ? `Podrías reforzar: ${missingPreview}.` : "No falta nada relevante."
    }`;
  }

  if (score >= 40) {
    return `Match moderado (${score}%). Coincides en ${matchedPreview}, pero te faltaría reforzar ${missingPreview || "algunas competencias clave"} antes de aplicar con confianza.`;
  }

  return `Match bajo (${score}%). La oferta pide principalmente ${
    missingPreview || "competencias que no aparecen en tu perfil"
  }. Considera adaptar tu CV o priorizar otras vacantes.`;
}
