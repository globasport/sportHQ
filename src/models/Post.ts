import { Schema, models, model, type Model, type InferSchemaType } from "mongoose";

const PostSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    excerpt: { type: String, default: "" },
    content: { type: String, required: true }, // Markdown
    // Max 3 images per post. images[0] is the cover shown on cards.
    images: { type: [String], default: [], validate: [(v: string[]) => v.length <= 3, "A post can have at most 3 images"] },
    category: { type: String, default: "General" },
    categorySlug: { type: String, default: "general", index: true },
    tags: { type: [String], default: [] },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    publishedAt: { type: Date, default: null },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
  },
  { timestamps: true }
);
PostSchema.index({ status: 1, publishedAt: -1 });

export type PostDoc = InferSchemaType<typeof PostSchema>;
const Post: Model<PostDoc> = (models.Post as Model<PostDoc>) || model<PostDoc>("Post", PostSchema);
export default Post;
