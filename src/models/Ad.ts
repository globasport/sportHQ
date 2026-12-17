import {
  Schema,
  models,
  model,
  type Model,
  type InferSchemaType,
} from "mongoose";

// Direct ads uploaded by the admin. Network ads (AdSense etc.) are configured via env vars instead.
const AdSchema = new Schema(
  {
    name: { type: String, required: true },
    placement: { type: String, required: true, index: true },
    type: { type: String, enum: ["image", "html"], default: "image" },
    imageUrl: { type: String, default: "" },
    linkUrl: { type: String, default: "" },
    altText: { type: String, default: "" },
    html: { type: String, default: "" },
    height: { type: Number, default: 250 },
    active: { type: Boolean, default: true },
    startsAt: { type: Date, default: null },
    endsAt: { type: Date, default: null },
    impressions: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
  },
  { timestamps: true },
);
export type AdDoc = InferSchemaType<typeof AdSchema>;
const Ad: Model<AdDoc> =
  (models.Ad as Model<AdDoc>) || model<AdDoc>("Ad", AdSchema);
export default Ad;
