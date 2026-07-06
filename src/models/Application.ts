import { Schema, model, models, type InferSchemaType } from "mongoose";

export const APPLICATION_STATUSES = [
  "wishlist",
  "applied",
  "interview",
  "offer",
  "rejected",
] as const;

const matchResultSchema = new Schema(
  {
    score: { type: Number, default: 0 },
    matchedSkills: { type: [String], default: [] },
    missingSkills: { type: [String], default: [] },
    summary: { type: String, default: "" },
    generatedAt: { type: Date },
  },
  { _id: false }
);

const timelineEntrySchema = new Schema(
  {
    status: { type: String, enum: APPLICATION_STATUSES, required: true },
    date: { type: Date, default: Date.now },
    note: { type: String, default: "" },
  },
  { _id: false }
);

const applicationSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    jobPosting: { type: Schema.Types.ObjectId, ref: "JobPosting", required: true },
    status: { type: String, enum: APPLICATION_STATUSES, default: "wishlist" },
    appliedDate: { type: Date },
    notes: { type: String, default: "" },
    match: { type: matchResultSchema, default: () => ({}) },
    coverLetterDraft: { type: String, default: "" },
    timeline: { type: [timelineEntrySchema], default: () => [] },
    reminderDate: { type: Date },
  },
  { timestamps: true }
);

export type Application = InferSchemaType<typeof applicationSchema>;

export default models.Application ?? model("Application", applicationSchema);
