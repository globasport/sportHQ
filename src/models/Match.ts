import {
  Schema,
  models,
  model,
  type Model,
  type InferSchemaType,
} from "mongoose";

const MatchSchema = new Schema(
  {
    home: { type: String, required: true, trim: true },
    away: { type: String, required: true, trim: true },
    competition: { type: String, default: "" },
    kickoff: { type: Date, required: true, index: true },
    streamUrl: { type: String, default: "" }, // official stream: embedded if the host is allowed, otherwise linked
    broadcaster: { type: String, default: "" },
  },
  { timestamps: true },
);
export type MatchDoc = InferSchemaType<typeof MatchSchema>;
const Match: Model<MatchDoc> =
  (models.Match as Model<MatchDoc>) || model<MatchDoc>("Match", MatchSchema);
export default Match;
