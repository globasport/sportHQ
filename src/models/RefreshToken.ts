import { Schema, models, model, type Model, type InferSchemaType } from "mongoose";

// Server-side record of every refresh token we issued. Lets us rotate, revoke and detect token theft.
const RefreshTokenSchema = new Schema(
  {
    jti: { type: String, required: true, unique: true },
    family: { type: String, required: true, index: true }, // one login = one family
    revokedAt: { type: Date, default: null },
    replacedBy: { type: String, default: "" },
    userAgent: { type: String, default: "" },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);
RefreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // MongoDB deletes expired rows

export type RefreshTokenDoc = InferSchemaType<typeof RefreshTokenSchema>;
const RefreshToken: Model<RefreshTokenDoc> =
  (models.RefreshToken as Model<RefreshTokenDoc>) || model<RefreshTokenDoc>("RefreshToken", RefreshTokenSchema);
export default RefreshToken;
