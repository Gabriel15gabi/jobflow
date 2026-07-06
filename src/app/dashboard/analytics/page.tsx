import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import ApplicationModel from "@/models/Application";
import {
  computeAverageScore,
  computeResponseRate,
  computeScoreBuckets,
  computeStatusCounts,
  computeWeeklyCounts,
} from "@/lib/analytics";
import type { ApplicationWithPosting } from "../types";
import { AnalyticsCharts } from "./AnalyticsCharts";
import { Card, CardContent } from "@/components/ui/Card";

export default async function AnalyticsPage() {
  const session = await auth();
  await connectDB();

  const applications = (JSON.parse(
    JSON.stringify(
      await ApplicationModel.find({ user: session!.user.id }).populate("jobPosting").lean()
    )
  ) as ApplicationWithPosting[]);

  const statusCounts = computeStatusCounts(applications);
  const weeklyCounts = computeWeeklyCounts(applications);
  const scoreBuckets = computeScoreBuckets(applications);
  const responseRate = computeResponseRate(applications);
  const averageScore = computeAverageScore(applications);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold">Analíticas</h1>
        <p className="text-sm text-muted">Cómo va tu búsqueda de empleo, de un vistazo.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent>
            <p className="text-sm text-muted">Total candidaturas</p>
            <p className="text-3xl font-bold">{applications.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <p className="text-sm text-muted">Tasa de respuesta</p>
            <p className="text-3xl font-bold">{responseRate}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <p className="text-sm text-muted">Match medio (IA)</p>
            <p className="text-3xl font-bold">{averageScore}%</p>
          </CardContent>
        </Card>
      </div>

      <AnalyticsCharts statusCounts={statusCounts} weeklyCounts={weeklyCounts} scoreBuckets={scoreBuckets} />
    </div>
  );
}
