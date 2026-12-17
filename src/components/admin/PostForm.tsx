"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { PostDTO } from "@/lib/posts";
import type { CategoryDTO } from "@/lib/categories";
import { adminJson } from "@/lib/admin-fetch";
import { useApiAction } from "@/hooks/useApiAction";
import { SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/Feedback";
import ImageUploader from "./ImageUploader";

export default function PostForm({ post, categories }: { post?: PostDTO; categories: CategoryDTO[] }) {
  const router = useRouter();
  const { busy, error, run } = useApiAction();
  const [images, setImages] = useState<string[]>(post?.images ?? []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = { ...Object.fromEntries(new FormData(e.currentTarget)), images };
    const res = await run(() => adminJson(post ? `/api/admin/posts/${post.id}` : "/api/admin/posts", post ? "PUT" : "POST", body));
    if (res) { router.push("/admin"); router.refresh(); }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <TextField label="Title *" name="title" required defaultValue={post?.title} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Slug (optional, auto from title)" name="slug" defaultValue={post?.slug} />
        <SelectField label="Category" name="categorySlug" defaultValue={post?.categorySlug ?? "general"} hint="Add more under Admin → Categories.">
          {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </SelectField>
      </div>
      <TextAreaField label="Excerpt" name="excerpt" rows={2} defaultValue={post?.excerpt} />
      <div>
        <span className="mb-1 block text-sm font-medium text-slate-700">Images (up to 3, first one is the cover)</span>
        <ImageUploader value={images} onChange={setImages} max={3} />
      </div>
      <TextAreaField label="Content * (Markdown)" name="content" required rows={18} defaultValue={post?.content} className="font-mono"
        hint="Images inside the text are ignored. Use the 3 image slots above." />
      <TextField label="Tags (comma separated)" name="tags" defaultValue={post?.tags.join(", ")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="SEO title" name="seoTitle" defaultValue={post?.seoTitle} />
        <TextField label="SEO description" name="seoDescription" defaultValue={post?.seoDescription} />
      </div>
      <SelectField label="Status" name="status" defaultValue={post?.status ?? "draft"}>
        <option value="draft">Draft</option><option value="published">Published</option>
      </SelectField>
      <FormError message={error} />
      <Button disabled={busy}>{busy ? "Saving…" : post ? "Save changes" : "Create post"}</Button>
    </form>
  );
}
