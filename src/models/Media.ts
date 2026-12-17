import { Schema, models, model, type Model } from "mongoose";

// Uploaded images are stored in MongoDB (works on Vercel, which has no writable disk).
const MediaSchema = new Schema(
  {
    filename: { type: String, default: "" },
    contentType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);
const Media: Model<{ filename: string; contentType: string; size: number; data: Buffer }> =
  (models.Media as never) || model("Media", MediaSchema);
export default Media;
