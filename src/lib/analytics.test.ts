import { describe, expect, it } from "vitest";
import {
  computeAverageScore,
  computeResponseRate,
  computeScoreBuckets,
  computeStatusCounts,
} from "./analytics";
import type { ApplicationWithPosting } from "@/app/dashboard/types";

function makeApplication(overrides: Partial<ApplicationWithPosting> = {}): ApplicationWithPosting {
  return {
    _id: Math.random().toString(),
    status: "wishlist",
    notes: "",
    timeline: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    jobPosting: {
      _id: "job1",
      title: "Dev",
      company: "Acme",
      description: "",
      url: "",
      location: "",
      remote: false,
      salaryRange: "",
    },
    ...overrides,
  };
}

describe("computeStatusCounts", () => {
  it("counts applications per status, including zero counts", () => {
    const apps = [makeApplication({ status: "applied" }), makeApplication({ status: "applied" })];
    const counts = computeStatusCounts(apps);
    expect(counts.find((c) => c.status === "applied")?.count).toBe(2);
    expect(counts.find((c) => c.status === "offer")?.count).toBe(0);
  });
});

describe("computeResponseRate", () => {
  it("returns 0 when there are no applied applications", () => {
    expect(computeResponseRate([makeApplication({ status: "wishlist" })])).toBe(0);
  });

  it("computes the percentage of applied applications that got a response", () => {
    const apps = [
      makeApplication({ status: "applied" }),
      makeApplication({ status: "interview" }),
      makeApplication({ status: "wishlist" }),
    ];
    expect(computeResponseRate(apps)).toBe(50);
  });
});

describe("computeAverageScore", () => {
  it("averages only applications that have a match score", () => {
    const apps = [
      makeApplication({ match: { score: 80, matchedSkills: [], missingSkills: [], summary: "" } }),
      makeApplication({ match: { score: 40, matchedSkills: [], missingSkills: [], summary: "" } }),
      makeApplication(),
    ];
    expect(computeAverageScore(apps)).toBe(60);
  });
});

describe("computeScoreBuckets", () => {
  it("places scores into the correct bucket", () => {
    const apps = [
      makeApplication({ match: { score: 10, matchedSkills: [], missingSkills: [], summary: "" } }),
      makeApplication({ match: { score: 90, matchedSkills: [], missingSkills: [], summary: "" } }),
    ];
    const buckets = computeScoreBuckets(apps);
    expect(buckets.find((b) => b.bucket === "0-25")?.count).toBe(1);
    expect(buckets.find((b) => b.bucket === "76-100")?.count).toBe(1);
  });
});
