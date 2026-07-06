"use client";

import { useDroppable } from "@dnd-kit/core";
import { cn } from "@/lib/utils";
import { ApplicationCard } from "./ApplicationCard";
import type { ApplicationStatus, ApplicationWithPosting } from "./types";

export function KanbanColumn({
  status,
  label,
  applications,
  onSelect,
}: {
  status: ApplicationStatus;
  label: string;
  applications: ApplicationWithPosting[];
  onSelect: (application: ApplicationWithPosting) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex min-h-[300px] flex-col gap-3 rounded-xl border border-border bg-slate-50/50 p-3 transition-colors",
        isOver && "border-primary bg-primary/5"
      )}
    >
      <div className="flex items-center justify-between px-1">
        <h3 className="text-sm font-semibold">{label}</h3>
        <span className="text-xs text-muted">{applications.length}</span>
      </div>
      <div className="flex flex-1 flex-col gap-2">
        {applications.map((application) => (
          <ApplicationCard
            key={application._id}
            application={application}
            onClick={() => onSelect(application)}
          />
        ))}
        {applications.length === 0 && (
          <p className="rounded-lg border border-dashed border-border p-3 text-center text-xs text-muted">
            Sin candidaturas
          </p>
        )}
      </div>
    </div>
  );
}
