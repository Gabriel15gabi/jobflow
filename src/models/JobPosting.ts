import { Schema, model, models, type InferSchemaType } from "mongoose";

const jobPostingSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    url: { type: String, default: "" },
    location: { type: String, default: "" },
    remote: { type: Boolean, default: false },
    salaryRange: { type: String, default: "" },
    tags: { type: [String], default: [] },
  },
  { timestamps: true }
);

export type JobPosting = InferSchemaType<typeof jobPostingSchema>;

export default models.JobPosting ?? model("JobPosting", jobPostingSchema);
