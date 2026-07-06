"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import type { ApplicationWithPosting } from "./types";

function scoreColor(score: number) {
  if (score >= 75) return "bg-emerald-500";
  if (score >= 40) return "bg-amber-500";
  return "bg-red-500";
}

export function ApplicationCard({
  application,
  onClick,
}: {
  application: ApplicationWithPosting;
  onClick?: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: application._id,
  });

  const style = transform ? { transform: CSS.Translate.toString(transform) } : undefined;
  const score = application.match?.score;

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={onClick}
      className={cn(
        "cursor-pointer touch-none p-3 hover:border-primary/40",
        isDragging && "opacity-40"
      )}
    >
      <p className="text-sm font-semibold leading-tight">{application.jobPosting.title}</p>
      <p className="text-xs text-muted">{application.jobPosting.company}</p>
      {typeof score === "number" && (
        <div className="mt-2">
          <div className="flex items-center justify-between text-[10px] text-muted">
            <span>Match IA</span>
            <span>{score}%</span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div className={cn("h-full", scoreColor(score))} style={{ width: `${score}%` }} />
          </div>
        </div>
      )}
    </Card>
  );
}
