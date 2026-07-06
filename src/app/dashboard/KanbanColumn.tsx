"use client";

import { useDroppable } from "@dnd-kit/core";
import { cn } from "@/lib/utils";
import { ApplicationCard } from "./ApplicationCard";
import type { ApplicationStatus, ApplicationWithPosting } from "./types";

const STATUS_DOT: Record<ApplicationStatus, string> = {
  wishlist: "bg-zinc-400",
  applied: "bg-blue-500",
  interview: "bg-amber-500",
  offer: "bg-emerald-500",
  rejected: "bg-red-400",
};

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
        "flex min-h-[320px] w-[76vw] min-w-[240px] max-w-[300px] shrink-0 snap-start flex-col gap-2.5 rounded-2xl border border-border bg-card p-3 transition-colors lg:w-auto lg:max-w-none",
        isOver && "border-accent bg-accent-soft/40"
      )}
    >
      <div className="flex items-center gap-2 px-1 pb-1">
        <span className={cn("h-2 w-2 rounded-full", STATUS_DOT[status])} />
        <h3 className="text-sm font-semibold">{label}</h3>
        <span className="ml-auto rounded-full bg-background px-2 py-0.5 text-xs font-medium text-muted">
          {applications.length}
        </span>
      </div>
      <div className="flex max-h-[56vh] flex-1 flex-col gap-2 overflow-y-auto pr-0.5 lg:max-h-[calc(100vh-16rem)]">
        {applications.map((application) => (
          <ApplicationCard
            key={application._id}
            application={application}
            onClick={() => onSelect(application)}
          />
        ))}
        {applications.length === 0 && (
          <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted">
            Arrastra aquí
          </p>
        )}
      </div>
    </div>
  );
}
