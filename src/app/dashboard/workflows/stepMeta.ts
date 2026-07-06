import type { StepType, TriggerType } from "./types";

export const TRIGGER_LABELS: Record<TriggerType, string> = {
  application_created: "Se crea una candidatura",
  status_changed: "Cambia el estado de una candidatura",
  reminder_due: "Vence un recordatorio (cron diario)",
  manual: "Solo manual (botón Ejecutar)",
};

export const STEP_LABELS: Record<StepType, string> = {
  run_ai_match: "Calcular match con IA",
  generate_cover_letter: "Generar carta de presentación",
  create_reminder: "Crear recordatorio",
  change_status: "Cambiar estado de la candidatura",
  send_notification: "Enviar notificación",
};

export const STEP_TYPES: StepType[] = [
  "run_ai_match",
  "generate_cover_letter",
  "create_reminder",
  "change_status",
  "send_notification",
];

export const APPLICATION_STATUS_OPTIONS = [
  "wishlist",
  "applied",
  "interview",
  "offer",
  "rejected",
];
