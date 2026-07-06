import { Schema, model, models, type InferSchemaType } from "mongoose";

export const TRIGGER_TYPES = [
  "application_created",
  "status_changed",
  "reminder_due",
  "manual",
] as const;

export const STEP_TYPES = [
  "run_ai_match",
  "generate_cover_letter",
  "create_reminder",
  "send_notification",
  "change_status",
] as const;

const stepSchema = new Schema(
  {
    type: { type: String, enum: STEP_TYPES, required: true },
    config: { type: Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

const workflowSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    trigger: {
      type: { type: String, enum: TRIGGER_TYPES, required: true },
      config: { type: Schema.Types.Mixed, default: {} },
    },
    steps: { type: [stepSchema], default: () => [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export type Workflow = InferSchemaType<typeof workflowSchema>;

export default models.Workflow ?? model("Workflow", workflowSchema);
