import { Schema, model, models, type InferSchemaType } from "mongoose";

const notificationSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: ["email_simulated", "reminder", "automation", "system"],
      default: "system",
    },
    title: { type: String, required: true },
    message: { type: String, default: "" },
    read: { type: Boolean, default: false },
    relatedApplication: { type: Schema.Types.ObjectId, ref: "Application" },
  },
  { timestamps: true }
);

export type Notification = InferSchemaType<typeof notificationSchema>;

export default models.Notification ?? model("Notification", notificationSchema);
