"use client";

import { useState } from "react";
import { Plus, Play, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { WorkflowBuilderDialog } from "./WorkflowBuilderDialog";
import { RunWorkflowDialog } from "./RunWorkflowDialog";
import { AutomationRunsLog } from "./AutomationRunsLog";
import { STEP_LABELS, TRIGGER_LABELS } from "./stepMeta";
import type { AutomationRunDoc, WorkflowDoc } from "./types";
import type { ApplicationWithPosting } from "../types";

export function WorkflowsClient({
  initialWorkflows,
  applications,
  initialRuns,
}: {
  initialWorkflows: WorkflowDoc[];
  applications: ApplicationWithPosting[];
  initialRuns: AutomationRunDoc[];
}) {
  const [workflows, setWorkflows] = useState(initialWorkflows);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editing, setEditing] = useState<WorkflowDoc | undefined>(undefined);
  const [runningWorkflow, setRunningWorkflow] = useState<WorkflowDoc | null>(null);
  const [latestRun, setLatestRun] = useState<AutomationRunDoc | null>(null);

  function handleSaved(workflow: WorkflowDoc) {
    setWorkflows((prev) => {
      const exists = prev.some((w) => w._id === workflow._id);
      return exists ? prev.map((w) => (w._id === workflow._id ? workflow : w)) : [workflow, ...prev];
    });
    setBuilderOpen(false);
    setEditing(undefined);
  }

  async function toggleActive(workflow: WorkflowDoc) {
    const res = await fetch(`/api/workflows/${workflow._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !workflow.active }),
    });
    if (res.ok) {
      const data = await res.json();
      setWorkflows((prev) => prev.map((w) => (w._id === workflow._id ? data.workflow : w)));
    }
  }

  async function remove(workflow: WorkflowDoc) {
    if (!confirm(`¿Eliminar el workflow "${workflow.name}"?`)) return;
    const res = await fetch(`/api/workflows/${workflow._id}`, { method: "DELETE" });
    if (res.ok) setWorkflows((prev) => prev.filter((w) => w._id !== workflow._id));
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button
          size="sm"
          onClick={() => {
            setEditing(undefined);
            setBuilderOpen(true);
          }}
        >
          <Plus size={16} /> Nuevo workflow
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {workflows.length === 0 && (
          <Card className="md:col-span-2">
            <CardContent>
              <p className="text-sm text-muted">
                Todavía no tienes automatizaciones. Crea una para, por ejemplo, calcular el match y
                generar la carta de presentación automáticamente cada vez que añadas una candidatura.
              </p>
            </CardContent>
          </Card>
        )}

        {workflows.map((workflow) => (
          <Card key={workflow._id}>
            <CardContent className="space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{workflow.name}</p>
                  {workflow.description && (
                    <p className="text-sm text-muted">{workflow.description}</p>
                  )}
                </div>
                <Badge tone={workflow.active ? "success" : "neutral"}>
                  {workflow.active ? "Activo" : "Pausado"}
                </Badge>
              </div>

              <div className="text-xs text-muted">
                <span className="font-medium">Disparador:</span> {TRIGGER_LABELS[workflow.trigger.type]}
              </div>

              <div className="flex flex-wrap gap-1">
                {workflow.steps.map((step, index) => (
                  <Badge key={index} tone="neutral">
                    {index + 1}. {STEP_LABELS[step.type]}
                  </Badge>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <Button size="sm" variant="secondary" onClick={() => setRunningWorkflow(workflow)}>
                  <Play size={14} /> Ejecutar
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setEditing(workflow);
                    setBuilderOpen(true);
                  }}
                >
                  <Pencil size={14} /> Editar
                </Button>
                <Button size="sm" variant="ghost" onClick={() => toggleActive(workflow)}>
                  {workflow.active ? "Pausar" : "Activar"}
                </Button>
                <Button size="sm" variant="danger" onClick={() => remove(workflow)}>
                  <Trash2 size={14} />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <AutomationRunsLog initialRuns={latestRun ? [latestRun, ...initialRuns] : initialRuns} />

      {builderOpen && (
        <WorkflowBuilderDialog
          existing={editing}
          onClose={() => {
            setBuilderOpen(false);
            setEditing(undefined);
          }}
          onSaved={handleSaved}
        />
      )}

      {runningWorkflow && (
        <RunWorkflowDialog
          workflow={runningWorkflow}
          applications={applications}
          onClose={() => setRunningWorkflow(null)}
          onRan={setLatestRun}
        />
      )}
    </div>
  );
}
