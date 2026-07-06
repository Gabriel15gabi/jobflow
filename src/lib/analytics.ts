import type { ApplicationWithPosting } from "@/app/dashboard/types";

export type StatusCount = { status: string; count: number };
export type WeeklyCount = { week: string; count: number };
export type ScoreBucket = { bucket: string; count: number };

const STATUS_ORDER = ["wishlist", "applied", "interview", "offer", "rejected"];

export function computeStatusCounts(applications: ApplicationWithPosting[]): StatusCount[] {
  const counts = new Map(STATUS_ORDER.map((status) => [status, 0]));
  for (const application of applications) {
    counts.set(application.status, (counts.get(application.status) ?? 0) + 1);
  }
  return STATUS_ORDER.map((status) => ({ status, count: counts.get(status) ?? 0 }));
}

export function computeResponseRate(applications: ApplicationWithPosting[]): number {
  const applied = applications.filter((application) => application.status !== "wishlist");
  if (applied.length === 0) return 0;
  const responded = applied.filter((application) =>
    ["interview", "offer", "rejected"].includes(application.status)
  );
  return Math.round((responded.length / applied.length) * 100);
}

export function computeAverageScore(applications: ApplicationWithPosting[]): number {
  const scored = applications.filter((application) => typeof application.match?.score === "number");
  if (scored.length === 0) return 0;
  const total = scored.reduce((sum, application) => sum + (application.match?.score ?? 0), 0);
  return Math.round(total / scored.length);
}

export function computeScoreBuckets(applications: ApplicationWithPosting[]): ScoreBucket[] {
  const buckets = [
    { bucket: "0-25", min: 0, max: 25 },
    { bucket: "26-50", min: 26, max: 50 },
    { bucket: "51-75", min: 51, max: 75 },
    { bucket: "76-100", min: 76, max: 100 },
  ];

  return buckets.map(({ bucket, min, max }) => ({
    bucket,
    count: applications.filter((application) => {
      const score = application.match?.score;
      return typeof score === "number" && score >= min && score <= max;
    }).length,
  }));
}

export function computeWeeklyCounts(applications: ApplicationWithPosting[]): WeeklyCount[] {
  const buckets = new Map<string, number>();

  for (const application of applications) {
    const date = new Date(application.createdAt);
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay());
    const key = weekStart.toISOString().slice(0, 10);
    buckets.set(key, (buckets.get(key) ?? 0) + 1);
  }

  return Array.from(buckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([week, count]) => ({ week, count }));
}
