"use client";

import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import type { ScoreBucket, StatusCount, WeeklyCount } from "@/lib/analytics";

const COLORS: Record<string, string> = {
  wishlist: "#94a3b8",
  applied: "#3b82f6",
  interview: "#f59e0b",
  offer: "#10b981",
  rejected: "#ef4444",
};

export function AnalyticsCharts({
  statusCounts,
  weeklyCounts,
  scoreBuckets,
}: {
  statusCounts: StatusCount[];
  weeklyCounts: WeeklyCount[];
  scoreBuckets: ScoreBucket[];
}) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Funnel por estado</CardTitle>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statusCounts}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="status" tick={{ fontSize: 12, fill: "var(--muted)" }} stroke="var(--border)" />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "var(--muted)" }} stroke="var(--border)" />
              <Tooltip
                cursor={{ fill: "var(--soft)" }}
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: 12,
                  color: "var(--foreground)",
                }}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {statusCounts.map((entry) => (
                  <Cell key={entry.status} fill={COLORS[entry.status]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Distribución de match IA</CardTitle>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={scoreBuckets}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="bucket" tick={{ fontSize: 12, fill: "var(--muted)" }} stroke="var(--border)" />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "var(--muted)" }} stroke="var(--border)" />
              <Tooltip
                cursor={{ fill: "var(--soft)" }}
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: 12,
                  color: "var(--foreground)",
                }}
              />
              <Bar dataKey="count" fill="var(--accent)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Candidaturas creadas por semana</CardTitle>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weeklyCounts}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="week" tick={{ fontSize: 12, fill: "var(--muted)" }} stroke="var(--border)" />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "var(--muted)" }} stroke="var(--border)" />
              <Tooltip
                cursor={{ fill: "var(--soft)" }}
                contentStyle={{
                  backgroundColor: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: 12,
                  color: "var(--foreground)",
                }}
              />
              <Line type="monotone" dataKey="count" stroke="var(--accent)" strokeWidth={2} dot={{ fill: "var(--accent)", strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
