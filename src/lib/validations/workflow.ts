import { z } from "zod";
import { TRIGGER_TYPES, STEP_TYPES } from "@/models/Workflow";

export const workflowStepSchema = z.object({
  type: z.enum(STEP_TYPES),
  config: z.record(z.string(), z.unknown()).default({}),
});

export const workflowSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio."),
  description: z.string().optional().default(""),
  trigger: z.object({
    type: z.enum(TRIGGER_TYPES),
    config: z.record(z.string(), z.unknown()).default({}),
  }),
  steps: z.array(workflowStepSchema).min(1, "Añade al menos un paso."),
  active: z.boolean().optional().default(true),
});
