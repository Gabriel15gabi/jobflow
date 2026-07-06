"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Input";
import type { ApplicationWithPosting } from "../types";
import type { AutomationRunDoc, WorkflowDoc } from "./types";

export function RunWorkflowDialog({
  workflow,
  applications,
  onClose,
  onRan,
}: {
  workflow: WorkflowDoc;
  applications: ApplicationWithPosting[];
  onClose: () => void;
  onRan: (run: AutomationRunDoc) => void;
}) {
  const [applicationId, setApplicationId] = useState(applications[0]?._id ?? "");
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRun() {
    setRunning(true);
    setError(null);
    const res = await fetch(`/api/workflows/${workflow._id}/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ applicationId: applicationId || undefined }),
    });
    setRunning(false);

    if (!res.ok) {
      setError("No se pudo ejecutar el workflow.");
      return;
    }

    const data = await res.json();
    if (data.run) onRan(data.run);
    onClose();
  }

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-[2px] sm:items-center sm:p-4">
      <div className="animate-slide-up w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Ejecutar &quot;{workflow.name}&quot;</h2>
          <button onClick={onClose} className="text-muted hover:text-foreground">
            <X size={18} />
          </button>
        </div>

        <Label htmlFor="application-picker">Contra qué candidatura</Label>
        <select
          id="application-picker"
          className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm"
          value={applicationId}
          onChange={(event) => setApplicationId(event.target.value)}
        >
          <option value="">Sin candidatura (solo pasos que no la necesiten)</option>
          {applications.map((application) => (
            <option key={application._id} value={application._id}>
              {application.jobPosting.title} · {application.jobPosting.company}
            </option>
          ))}
        </select>

        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleRun} disabled={running}>
            {running ? "Ejecutando..." : "Ejecutar ahora"}
          </Button>
        </div>
      </div>
    </div>
  );
}
