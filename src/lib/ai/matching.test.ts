import { describe, expect, it } from "vitest";
import { computeMatch } from "./matching";

describe("computeMatch", () => {
  it("scores 100 when every skill in the posting is in the profile", () => {
    const result = computeMatch(
      ["react", "typescript", "node.js"],
      "Buscamos developer con React y TypeScript."
    );
    expect(result.score).toBe(100);
    expect(result.missingSkills).toHaveLength(0);
  });

  it("scores 0 when none of the posting's skills are in the profile", () => {
    const result = computeMatch(["python", "django"], "Buscamos experto en React y GraphQL.");
    expect(result.score).toBe(0);
    expect(result.matchedSkills).toHaveLength(0);
  });

  it("is case-insensitive and deduplicated by the skill dictionary", () => {
    const result = computeMatch(["React"], "REACT react React");
    expect(result.matchedSkills).toEqual(["react"]);
    expect(result.score).toBe(100);
  });

  it("falls back to a neutral score when no known skills are detected in the posting", () => {
    const result = computeMatch(["react"], "Se busca persona con muchas ganas de aprender.");
    expect(result.score).toBe(50);
  });

  it("is deterministic for the same inputs", () => {
    const a = computeMatch(["react", "sql"], "Puesto de React con SQL y Docker.");
    const b = computeMatch(["react", "sql"], "Puesto de React con SQL y Docker.");
    expect(a.score).toBe(b.score);
    expect(a.matchedSkills).toEqual(b.matchedSkills);
  });
});
