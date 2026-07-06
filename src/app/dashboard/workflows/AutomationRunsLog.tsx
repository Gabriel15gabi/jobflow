"use client";

import { useState } from "react";
import { RefreshCw, ChevronDown, ChevronUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { AutomationRunDoc } from "./types";

const STATUS_TONE: Record<string, BadgeTone> = {
  success: "success",
  partial: "warning",
  failed: "danger",
};

export function AutomationRunsLog({ initialRuns }: { initialRuns: AutomationRunDoc[] }) {
  const [runs, setRuns] = useState(initialRuns);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function refresh() {
    setLoading(true);
    const res = await fetch("/api/automation-runs");
    if (res.ok) {
      const data = await res.json();
      setRuns(data.runs);
    }
    setLoading(false);
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Historial de ejecuciones</CardTitle>
        <Button size="sm" variant="secondary" onClick={refresh} disabled={loading}>
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Actualizar
        </Button>
      </CardHeader>
      <CardContent className="space-y-2">
        {runs.length === 0 && (
          <p className="text-sm text-muted">
            Todavía no se ha ejecutado ninguna automatización. Crea una candidatura o un workflow
            manual para ver esto en acción.
          </p>
        )}
        {runs.map((run) => {
          const workflowName = typeof run.workflow === "string" ? run.workflow : run.workflow.name;
          const isOpen = expanded === run._id;
          return (
            <div key={run._id} className="rounded-lg border border-border">
              <button
                onClick={() => setExpanded(isOpen ? null : run._id)}
                className="flex w-full items-center justify-between p-3 text-left"
              >
                <div>
                  <p className="text-sm font-medium">{workflowName}</p>
                  <p className="text-xs text-muted">
                    Disparado por {run.triggeredBy} · {new Date(run.createdAt).toLocaleString("es-ES")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={STATUS_TONE[run.status]}>{run.status}</Badge>
                  {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              </button>
              {isOpen && (
                <div className="space-y-1 border-t border-border p-3">
                  {run.steps.map((step, index) => (
                    <div key={index} className="flex items-center justify-between text-xs">
                      <span>{step.type}</span>
                      <Badge tone={step.status === "success" ? "success" : step.status === "failed" ? "danger" : "neutral"}>
                        {step.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
