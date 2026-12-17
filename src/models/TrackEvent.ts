import { Schema, models, model, type Model, type InferSchemaType } from "mongoose";

// One row per tracked action. No IP addresses are stored; visitors are pseudonymous random ids.
const TrackEventSchema = new Schema({
  type: { type: String, enum: ["pageview", "click", "share", "ad_view", "ad_click"], required: true },
  path: { type: String, default: "" },
  target: { type: String, default: "" }, // clicked URL, share platform, or ad id
  label: { type: String, default: "" },
  visitorId: { type: String, index: true },
  sessionId: { type: String },
  entry: { type: Boolean, default: false }, // first pageview of a session (traffic source)
  referrer: { type: String, default: "" },
  device: { type: String, default: "" },
  browser: { type: String, default: "" },
  country: { type: String, default: "" },
  utmSource: { type: String, default: "" },
  utmMedium: { type: String, default: "" },
  utmCampaign: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now, index: true },
});
TrackEventSchema.index({ type: 1, createdAt: -1 });
TrackEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 400 }); // auto-delete after ~13 months

export type TrackEventDoc = InferSchemaType<typeof TrackEventSchema>;
const TrackEvent: Model<TrackEventDoc> = (models.TrackEvent as Model<TrackEventDoc>) || model<TrackEventDoc>("TrackEvent", TrackEventSchema);
export default TrackEvent;
