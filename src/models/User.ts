import { Schema, model, models, type InferSchemaType } from "mongoose";

const skillProfileSchema = new Schema(
  {
    rawCvText: { type: String, default: "" },
    skills: { type: [String], default: [] },
    yearsExperience: { type: Number, default: 0 },
    headline: { type: String, default: "" },
  },
  { _id: false }
);

const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    profile: { type: skillProfileSchema, default: () => ({}) },
  },
  { timestamps: true }
);

export type User = InferSchemaType<typeof userSchema>;

export default models.User ?? model("User", userSchema);
