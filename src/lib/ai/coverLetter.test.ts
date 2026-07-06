import { describe, expect, it } from "vitest";
import { generateCoverLetterDraft } from "./coverLetter";

describe("generateCoverLetterDraft", () => {
  it("includes the candidate name, job title and company", () => {
    const draft = generateCoverLetterDraft({
      candidateName: "Gabriel",
      jobTitle: "Frontend Developer",
      company: "Acme Inc.",
      matchedSkills: ["react", "typescript"],
      missingSkills: ["graphql"],
    });

    expect(draft).toContain("Gabriel");
    expect(draft).toContain("Frontend Developer");
    expect(draft).toContain("Acme Inc.");
    expect(draft).toContain("react");
  });

  it("still produces a valid letter with no matched skills", () => {
    const draft = generateCoverLetterDraft({
      candidateName: "Gabriel",
      jobTitle: "Backend Developer",
      company: "Vela",
      matchedSkills: [],
      missingSkills: ["python"],
    });

    expect(draft.length).toBeGreaterThan(0);
    expect(draft).toContain("Vela");
  });
});
