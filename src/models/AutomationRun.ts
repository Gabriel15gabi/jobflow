import { Schema, model, models, type InferSchemaType } from "mongoose";

const stepResultSchema = new Schema(
  {
    type: { type: String, required: true },
    status: { type: String, enum: ["success", "failed", "skipped"], required: true },
    output: { type: Schema.Types.Mixed, default: {} },
    error: { type: String },
    startedAt: { type: Date, default: Date.now },
    finishedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const automationRunSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    workflow: { type: Schema.Types.ObjectId, ref: "Workflow", required: true },
    application: { type: Schema.Types.ObjectId, ref: "Application" },
    triggeredBy: { type: String, required: true },
    status: { type: String, enum: ["success", "failed", "partial"], default: "success" },
    steps: { type: [stepResultSchema], default: () => [] },
  },
  { timestamps: true }
);

export type AutomationRun = InferSchemaType<typeof automationRunSchema>;

export default models.AutomationRun ?? model("AutomationRun", automationRunSchema);
