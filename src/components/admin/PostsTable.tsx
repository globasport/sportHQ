import type { PostDTO } from "@/lib/posts";
import { ButtonLink } from "@/components/ui/Button";
import { SITE_URL } from "@/lib/seo";
import { Badge } from "@/components/ui/Feedback";
import { TableShell } from "@/components/ui/Layout";
import DeleteButton from "./DeleteButton";

export default function PostsTable({ posts }: { posts: PostDTO[] }) {
  return (
    <TableShell headers={["Title", "Status", "Category", "Actions"]} empty="No posts yet.">
      {posts.map((p) => (
        <tr key={p.id} className="border-t border-slate-100">
          <td className="p-3 font-medium">{p.title}</td>
          <td className="p-3"><Badge tone={p.status === "published" ? "green" : "amber"}>{p.status}</Badge></td>
          <td className="p-3">{p.category}</td>
          <td className="flex gap-4 p-3">
            <ButtonLink variant="link" href={`/admin/${p.id}/edit`} prefetch={false}>Edit</ButtonLink>
            {p.status === "published" && <ButtonLink variant="link" href={`${SITE_URL}/blog/${p.slug}`} target="_blank" className="!text-slate-600">View</ButtonLink>}
            <DeleteButton url={`/api/admin/posts/${p.id}`} title={p.title} />
          </td>
        </tr>
      ))}
    </TableShell>
  );
}
