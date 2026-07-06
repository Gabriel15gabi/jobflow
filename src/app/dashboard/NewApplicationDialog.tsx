"use client";

import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Label, Textarea } from "@/components/ui/Input";
import type { ApplicationWithPosting } from "./types";

export function NewApplicationDialog({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (application: ApplicationWithPosting) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const form = new FormData(event.currentTarget);
    const payload = {
      title: form.get("title"),
      company: form.get("company"),
      description: form.get("description"),
      url: form.get("url"),
      location: form.get("location"),
      remote: form.get("remote") === "on",
      salaryRange: form.get("salaryRange"),
      notes: form.get("notes"),
    };

    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setLoading(false);

    if (!res.ok) {
      setError("No se pudo crear la candidatura. Revisa los campos obligatorios.");
      return;
    }

    const data = await res.json();
    onCreated(data.application);
  }

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-[2px] sm:items-center sm:p-4">
      <div className="animate-slide-up w-full max-w-lg rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Nueva candidatura</h2>
          <button onClick={onClose} className="text-muted hover:text-foreground">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-3 overflow-y-auto pr-1">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="title">Puesto</Label>
              <Input id="title" name="title" required placeholder="Frontend Developer" />
            </div>
            <div>
              <Label htmlFor="company">Empresa</Label>
              <Input id="company" name="company" required placeholder="Acme Inc." />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Descripción de la oferta</Label>
            <Textarea
              id="description"
              name="description"
              rows={5}
              placeholder="Pega aquí la descripción del puesto para que la IA calcule el match..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="location">Ubicación</Label>
              <Input id="location" name="location" placeholder="Madrid / Remoto" />
            </div>
            <div>
              <Label htmlFor="salaryRange">Salario</Label>
              <Input id="salaryRange" name="salaryRange" placeholder="30-38k" />
            </div>
          </div>

          <div>
            <Label htmlFor="url">URL de la oferta</Label>
            <Input id="url" name="url" placeholder="https://..." />
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="remote" className="rounded border-border" />
            Remoto
          </label>

          <div>
            <Label htmlFor="notes">Notas</Label>
            <Textarea id="notes" name="notes" rows={2} placeholder="Notas personales..." />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creando..." : "Crear y calcular match"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
