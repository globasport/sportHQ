import {
  Schema,
  models,
  model,
  type Model,
  type InferSchemaType,
} from "mongoose";

const CategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: "" },
  },
  { timestamps: true },
);
export type CategoryDoc = InferSchemaType<typeof CategorySchema>;
const Category: Model<CategoryDoc> =
  (models.Category as Model<CategoryDoc>) ||
  model<CategoryDoc>("Category", CategorySchema);
export default Category;
