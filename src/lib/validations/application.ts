import { z } from "zod";
import { APPLICATION_STATUSES } from "@/models/Application";

export const createApplicationSchema = z.object({
  title: z.string().min(1, "El puesto es obligatorio."),
  company: z.string().min(1, "La empresa es obligatoria."),
  description: z.string().optional().default(""),
  url: z.string().optional().default(""),
  location: z.string().optional().default(""),
  remote: z.boolean().optional().default(false),
  salaryRange: z.string().optional().default(""),
  notes: z.string().optional().default(""),
});

export const updateApplicationSchema = z.object({
  status: z.enum(APPLICATION_STATUSES).optional(),
  notes: z.string().optional(),
  reminderDate: z.string().optional(),
});
