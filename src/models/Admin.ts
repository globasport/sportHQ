import { Schema, models, model, type Model } from "mongoose";

const AdminSchema = new Schema(
  {
    name: { type: String, default: "" },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);
type AdminDoc = { name: string; email: string; passwordHash: string };
const Admin: Model<AdminDoc> = (models.Admin as Model<AdminDoc>) || model<AdminDoc>("Admin", AdminSchema);
export default Admin;
