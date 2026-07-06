"use client";

import { useState } from "react";
import { X, Plus, Trash2, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Label, Textarea } from "@/components/ui/Input";
import { STEP_LABELS, STEP_TYPES, TRIGGER_LABELS, APPLICATION_STATUS_OPTIONS } from "./stepMeta";
import type { StepType, TriggerType, WorkflowDoc, WorkflowStep } from "./types";

const TRIGGER_TYPES: TriggerType[] = ["application_created", "status_changed", "reminder_due", "manual"];

function defaultConfigFor(type: StepType): Record<string, unknown> {
  switch (type) {
    case "create_reminder":
      return { daysFromNow: 3 };
    case "change_status":
      return { status: "applied" };
    case "send_notification":
      return { title: "Actualización de candidatura", message: "Tu workflow se ha ejecutado.", channel: "in-app" };
    default:
      return {};
  }
}

export function WorkflowBuilderDialog({
  existing,
  onClose,
  onSaved,
}: {
  existing?: WorkflowDoc;
  onClose: () => void;
  onSaved: (workflow: WorkflowDoc) => void;
}) {
  const [name, setName] = useState(existing?.name ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [triggerType, setTriggerType] = useState<TriggerType>(existing?.trigger.type ?? "application_created");
  const [toStatus, setToStatus] = useState<string>((existing?.trigger.config.toStatus as string) ?? "any");
  const [steps, setSteps] = useState<WorkflowStep[]>(
    existing?.steps ?? [{ type: "run_ai_match", config: {} }]
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function addStep() {
    setSteps((prev) => [...prev, { type: "run_ai_match", config: {} }]);
  }

  function removeStep(index: number) {
    setSteps((prev) => prev.filter((_, i) => i !== index));
  }

  function updateStepType(index: number, type: StepType) {
    setSteps((prev) =>
      prev.map((step, i) => (i === index ? { type, config: defaultConfigFor(type) } : step))
    );
  }

  function updateStepConfig(index: number, key: string, value: unknown) {
    setSteps((prev) =>
      prev.map((step, i) => (i === index ? { ...step, config: { ...step.config, [key]: value } } : step))
    );
  }

  async function handleSave() {
    setError(null);
    if (!name.trim()) {
      setError("Ponle un nombre al workflow.");
      return;
    }
    if (steps.length === 0) {
      setError("Añade al menos un paso.");
      return;
    }

    setSaving(true);
    const payload = {
      name,
      description,
      trigger: {
        type: triggerType,
        config: triggerType === "status_changed" ? { toStatus: toStatus === "any" ? undefined : toStatus } : {},
      },
      steps,
      active: existing?.active ?? true,
    };

    const res = await fetch(existing ? `/api/workflows/${existing._id}` : "/api/workflows", {
      method: existing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);

    if (!res.ok) {
      setError("No se pudo guardar el workflow.");
      return;
    }

    const data = await res.json();
    onSaved(data.workflow);
  }

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-[2px] sm:items-center sm:p-4">
      <div className="animate-slide-up w-full max-w-2xl rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{existing ? "Editar workflow" : "Nuevo workflow"}</h2>
          <button onClick={onClose} className="text-muted hover:text-foreground">
            <X size={18} />
          </button>
        </div>

        <div className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
          <div>
            <Label htmlFor="wf-name">Nombre</Label>
            <Input
              id="wf-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ej. Auto-preparar cada nueva candidatura"
            />
          </div>

          <div>
            <Label htmlFor="wf-description">Descripción</Label>
            <Textarea
              id="wf-description"
              rows={2}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          <div className="rounded-lg border border-border p-4">
            <Label>Disparador</Label>
            <select
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm"
              value={triggerType}
              onChange={(event) => setTriggerType(event.target.value as TriggerType)}
            >
              {TRIGGER_TYPES.map((type) => (
                <option key={type} value={type}>
                  {TRIGGER_LABELS[type]}
                </option>
              ))}
            </select>

            {triggerType === "status_changed" && (
              <div className="mt-3">
                <Label htmlFor="to-status">Cuando el nuevo estado sea</Label>
                <select
                  id="to-status"
                  className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm"
                  value={toStatus}
                  onChange={(event) => setToStatus(event.target.value)}
                >
                  <option value="any">Cualquier estado</option>
                  {APPLICATION_STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <Label className="mb-0">Pasos (se ejecutan en orden)</Label>
              <Button size="sm" variant="secondary" onClick={addStep} type="button">
                <Plus size={14} /> Añadir paso
              </Button>
            </div>

            <div className="space-y-2">
              {steps.map((step, index) => (
                <div key={index} className="rounded-lg border border-border p-3">
                  <div className="mb-2 flex items-center gap-2">
                    <GripVertical size={14} className="text-slate-300" />
                    <span className="text-xs font-medium text-muted">Paso {index + 1}</span>
                    <select
                      className="ml-auto flex-1 rounded-md border border-border bg-white px-2 py-1 text-sm"
                      value={step.type}
                      onChange={(event) => updateStepType(index, event.target.value as StepType)}
                    >
                      {STEP_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {STEP_LABELS[type]}
                        </option>
                      ))}
                    </select>
                    <button onClick={() => removeStep(index)} className="text-muted hover:text-red-600">
                      <Trash2 size={14} />
                    </button>
                  </div>

                  {step.type === "create_reminder" && (
                    <div>
                      <Label className="text-xs">Días desde ahora</Label>
                      <Input
                        type="number"
                        min={1}
                        value={(step.config.daysFromNow as number) ?? 3}
                        onChange={(event) => updateStepConfig(index, "daysFromNow", Number(event.target.value))}
                      />
                    </div>
                  )}

                  {step.type === "change_status" && (
                    <div>
                      <Label className="text-xs">Nuevo estado</Label>
                      <select
                        className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm"
                        value={(step.config.status as string) ?? "applied"}
                        onChange={(event) => updateStepConfig(index, "status", event.target.value)}
                      >
                        {APPLICATION_STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {step.type === "send_notification" && (
                    <div className="space-y-2">
                      <div>
                        <Label className="text-xs">Título</Label>
                        <Input
                          value={(step.config.title as string) ?? ""}
                          onChange={(event) => updateStepConfig(index, "title", event.target.value)}
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Mensaje</Label>
                        <Input
                          value={(step.config.message as string) ?? ""}
                          onChange={(event) => updateStepConfig(index, "message", event.target.value)}
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Canal</Label>
                        <select
                          className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm"
                          value={(step.config.channel as string) ?? "in-app"}
                          onChange={(event) => updateStepConfig(index, "channel", event.target.value)}
                        >
                          <option value="in-app">En la app</option>
                          <option value="email">Email (simulado)</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {(step.type === "run_ai_match" || step.type === "generate_cover_letter") && (
                    <p className="text-xs text-muted">Sin configuración adicional.</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="button" onClick={handleSave} disabled={saving}>
              {saving ? "Guardando..." : "Guardar workflow"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
