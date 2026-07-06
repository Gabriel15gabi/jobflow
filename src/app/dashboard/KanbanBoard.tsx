"use client";

import { useState } from "react";
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, MouseSensor, TouchSensor, useSensor, useSensors } from "@dnd-kit/core";
import { Button } from "@/components/ui/Button";
import { Plus } from "lucide-react";
import { KanbanColumn } from "./KanbanColumn";
import { ApplicationCard } from "./ApplicationCard";
import { NewApplicationDialog } from "./NewApplicationDialog";
import { ApplicationDetailSheet } from "./ApplicationDetailSheet";
import type { ApplicationStatus, ApplicationWithPosting } from "./types";

const COLUMNS: { status: ApplicationStatus; label: string }[] = [
  { status: "wishlist", label: "Wishlist" },
  { status: "applied", label: "Aplicado" },
  { status: "interview", label: "Entrevista" },
  { status: "offer", label: "Oferta" },
  { status: "rejected", label: "Rechazado" },
];

export function KanbanBoard({ initialApplications }: { initialApplications: ApplicationWithPosting[] }) {
  const [applications, setApplications] = useState(initialApplications);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selected, setSelected] = useState<ApplicationWithPosting | null>(null);

  // Mouse drags start after a small movement; touch drags need a long-press so
  // they don't fight the horizontal swipe of the column carousel on mobile.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } })
  );

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string);
  }

  async function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const newStatus = over.id as ApplicationStatus;
    const application = applications.find((app) => app._id === active.id);
    if (!application || application.status === newStatus) return;

    setApplications((prev) =>
      prev.map((app) => (app._id === active.id ? { ...app, status: newStatus } : app))
    );

    const res = await fetch(`/api/applications/${active.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });

    if (res.ok) {
      const data = await res.json();
      setApplications((prev) => prev.map((app) => (app._id === active.id ? data.application : app)));
    }
  }

  function handleCreated(application: ApplicationWithPosting) {
    setApplications((prev) => [application, ...prev]);
    setDialogOpen(false);
  }

  function handleUpdated(application: ApplicationWithPosting) {
    setApplications((prev) => prev.map((app) => (app._id === application._id ? application : app)));
    setSelected(application);
  }

  function handleDeleted(id: string) {
    setApplications((prev) => prev.filter((app) => app._id !== id));
    setSelected(null);
  }

  const activeApplication = applications.find((app) => app._id === activeId);

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button size="sm" onClick={() => setDialogOpen(true)}>
          <Plus size={16} /> Nueva candidatura
        </Button>
      </div>

      <DndContext id="kanban-board" sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 lg:grid lg:grid-cols-5 lg:overflow-visible lg:pb-0">
          {COLUMNS.map((column) => (
            <KanbanColumn
              key={column.status}
              status={column.status}
              label={column.label}
              applications={applications.filter((app) => app.status === column.status)}
              onSelect={setSelected}
            />
          ))}
        </div>
        <DragOverlay>
          {activeApplication ? <ApplicationCard application={activeApplication} /> : null}
        </DragOverlay>
      </DndContext>

      {dialogOpen && (
        <NewApplicationDialog onClose={() => setDialogOpen(false)} onCreated={handleCreated} />
      )}

      {selected && (
        <ApplicationDetailSheet
          application={selected}
          onClose={() => setSelected(null)}
          onUpdated={handleUpdated}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  );
}
