import Link from "next/link";
import { requireRole } from "@/modules/auth/dal";
import { listAllBulletinPosts } from "@/modules/bulletin/queries";
import { canPostBulletin } from "@/modules/bulletin/permissions";
import { BulletinForm } from "./bulletin-form";

export default async function AdminBulletinPage() {
  const user = await requireRole(["admin", "secretariat", "treasurer"], "/admin/buletin");
  const posts = await listAllBulletinPosts();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#002060]">Bulletin management</h1>
          <p className="text-sm text-slate-600">Publish official news and events for all DPMM members.</p>
        </div>
        <Link href="/portal/buletin" className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
          View portal
        </Link>
      </div>

      {canPostBulletin(user.role) && <BulletinForm />}

      <div className="space-y-3">
        {posts.map((post) => (
          <article key={post.id} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold">{post.status}</span>
              <span>{post.category}</span>
              {post.isPinned && <span className="text-amber-700">Pinned</span>}
            </div>
            <h2 className="mt-1 font-semibold text-slate-900">{post.title}</h2>
            <p className="mt-1 line-clamp-3 text-sm text-slate-600">{post.body}</p>

            {post.category === "ACARA" && (
              <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                {post.eventDate && (
                  <div>
                    <strong>Date:</strong>{" "}
                    {new Date(post.eventDate).toLocaleString("en-MY")}
                  </div>
                )}
                {post.eventLocation && (
                  <div>
                    <strong>Location:</strong> {post.eventLocation}
                  </div>
                )}
                {post.eventDate && (
                  <a
                    href={`/api/bulletin/events/${post.id}/calendar`}
                    download
                    className="mt-3 inline-flex min-h-11 items-center justify-center rounded-md bg-[#002060] px-4 py-2 text-sm font-semibold text-white"
                    aria-label={`Add ${post.title} to calendar`}
                  >
                    Add to calendar
                  </a>
                )}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
