"use client";

import { useState } from "react";
import { X, ExternalLink, RefreshCw, FileText, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Textarea } from "@/components/ui/Input";
import type { ApplicationWithPosting } from "./types";

const STATUS_TONE: Record<string, BadgeTone> = {
  wishlist: "wishlist",
  applied: "applied",
  interview: "interview",
  offer: "offer",
  rejected: "rejected",
};

export function ApplicationDetailSheet({
  application,
  onClose,
  onUpdated,
  onDeleted,
}: {
  application: ApplicationWithPosting;
  onClose: () => void;
  onUpdated: (application: ApplicationWithPosting) => void;
  onDeleted: (id: string) => void;
}) {
  const [notes, setNotes] = useState(application.notes ?? "");
  const [busy, setBusy] = useState<string | null>(null);
  const { jobPosting, match } = application;

  async function saveNotes() {
    setBusy("notes");
    const res = await fetch(`/api/applications/${application._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes }),
    });
    setBusy(null);
    if (res.ok) onUpdated((await res.json()).application);
  }

  async function runMatch() {
    setBusy("match");
    const res = await fetch(`/api/applications/${application._id}/run-match`, { method: "POST" });
    setBusy(null);
    if (res.ok) {
      const data = await res.json();
      onUpdated({ ...application, match: data.match });
    }
  }

  async function generateCoverLetter() {
    setBusy("letter");
    const res = await fetch(`/api/applications/${application._id}/generate-cover-letter`, {
      method: "POST",
    });
    setBusy(null);
    if (res.ok) {
      const data = await res.json();
      onUpdated({ ...application, coverLetterDraft: data.coverLetterDraft });
    }
  }

  async function remove() {
    if (!confirm("¿Eliminar esta candidatura?")) return;
    setBusy("delete");
    const res = await fetch(`/api/applications/${application._id}`, { method: "DELETE" });
    setBusy(null);
    if (res.ok) onDeleted(application._id);
  }

  return (
    <div className="animate-fade-in fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]">
      <div className="animate-slide-in-right h-full w-full max-w-lg overflow-y-auto bg-white p-6 pb-24 shadow-2xl sm:rounded-l-2xl sm:pb-6">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold">{jobPosting.title}</h2>
            <p className="text-sm text-muted">{jobPosting.company}</p>
            <Badge tone={STATUS_TONE[application.status]} className="mt-2 capitalize">
              {application.status}
            </Badge>
          </div>
          <button onClick={onClose} className="text-muted hover:text-foreground">
            <X size={18} />
          </button>
        </div>

        {jobPosting.url && (
          <a
            href={jobPosting.url}
            target="_blank"
            rel="noreferrer"
            className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline"
          >
            Ver oferta original <ExternalLink size={14} />
          </a>
        )}

        {jobPosting.description && (
          <div className="mb-5">
            <h3 className="mb-1 text-sm font-semibold">Descripción</h3>
            <p className="whitespace-pre-line text-sm text-muted">{jobPosting.description}</p>
          </div>
        )}

        <div className="mb-5 rounded-lg border border-border p-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Match IA</h3>
            <Button size="sm" variant="secondary" onClick={runMatch} disabled={busy === "match"}>
              <RefreshCw size={14} className={busy === "match" ? "animate-spin" : ""} /> Recalcular
            </Button>
          </div>
          {match ? (
            <>
              <p className="text-3xl font-bold tracking-tight text-accent">{match.score}%</p>
              <p className="mt-1 text-sm text-muted">{match.summary}</p>
              {match.matchedSkills.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {match.matchedSkills.map((skill) => (
                    <Badge key={skill} tone="success">
                      {skill}
                    </Badge>
                  ))}
                </div>
              )}
              {match.missingSkills.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {match.missingSkills.map((skill) => (
                    <Badge key={skill} tone="warning">
                      {skill}
                    </Badge>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-muted">Sin calcular todavía.</p>
          )}
        </div>

        <div className="mb-5 rounded-lg border border-border p-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Carta de presentación</h3>
            <Button size="sm" variant="secondary" onClick={generateCoverLetter} disabled={busy === "letter"}>
              <FileText size={14} /> Generar
            </Button>
          </div>
          {application.coverLetterDraft ? (
            <p className="whitespace-pre-line text-sm text-muted">{application.coverLetterDraft}</p>
          ) : (
            <p className="text-sm text-muted">Sin generar todavía.</p>
          )}
        </div>

        <div className="mb-5">
          <h3 className="mb-1 text-sm font-semibold">Notas</h3>
          <Textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} />
          <Button size="sm" variant="secondary" className="mt-2" onClick={saveNotes} disabled={busy === "notes"}>
            Guardar notas
          </Button>
        </div>

        {application.timeline?.length > 0 && (
          <div className="mb-5">
            <h3 className="mb-2 text-sm font-semibold">Historial</h3>
            <ul className="space-y-1 text-sm text-muted">
              {application.timeline.map((entry, index) => (
                <li key={index} className="flex justify-between">
                  <span className="capitalize">{entry.status}</span>
                  <span>{new Date(entry.date).toLocaleDateString("es-ES")}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <Button variant="danger" size="sm" onClick={remove} disabled={busy === "delete"}>
          <Trash2 size={14} /> Eliminar candidatura
        </Button>
      </div>
    </div>
  );
}
