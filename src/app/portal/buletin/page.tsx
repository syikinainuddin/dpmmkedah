import Link from "next/link";
import { requireServiceAccess } from "@/modules/portal/access";
import { listBulletinPosts } from "@/modules/bulletin/queries";
import { englishLookupLabel } from "@/lib/english-labels";

export const dynamic = "force-dynamic";

export default async function BulletinPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  await requireServiceAccess("/portal/buletin");
  const params = await searchParams;
  const activeCat =
    params.category === "PENGUMUMAN" || params.category === "ACARA"
      ? params.category
      : undefined;

  const posts = await listBulletinPosts(activeCat);

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 pb-24">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#002060]">Bulletin board</h1>
          <p className="text-sm text-slate-600">
            Official announcements and event invitations from DPMM Kedah.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/portal/buletin"
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              !activeCat ? "bg-[#002060] text-white" : "bg-slate-100 text-slate-700"
            }`}
          >
            All
          </Link>
          <Link
            href="/portal/buletin?category=PENGUMUMAN"
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              activeCat === "PENGUMUMAN"
                ? "bg-[#002060] text-white"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            Announcements
          </Link>
          <Link
            href="/portal/buletin?category=ACARA"
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              activeCat === "ACARA"
                ? "bg-[#DC2626] text-white"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            Events
          </Link>
        </div>
      </header>

      <div className="space-y-4">
        {posts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            No official updates at the moment.
          </div>
        ) : (
          posts.map((post) => (
            <article
              key={post.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="mb-2 flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    post.category === "ACARA"
                      ? "bg-rose-50 text-[#DC2626]"
                      : "bg-slate-100 text-[#002060]"
                  }`}
                >
                  {englishLookupLabel(post.category)}
                </span>
                {post.isPinned && (
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                    Pinned
                  </span>
                )}
              </div>
              <h2 className="text-lg font-semibold text-slate-900">{post.title}</h2>
              <p className="mt-2 whitespace-pre-line text-sm text-slate-700">
                {post.body}
              </p>
              {(post.eventDate || post.eventLocation) && (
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
                </div>
              )}
              {post.category === "ACARA" && post.eventDate && (
                <a
                  href={`/api/bulletin/events/${post.id}/calendar`}
                  download
                  className="mt-3 inline-flex min-h-11 items-center justify-center rounded-md bg-[#002060] px-4 py-2 text-sm font-semibold text-white hover:bg-[#00184a]"
                  aria-label={`Add ${post.title} to calendar`}
                >
                  Add to calendar
                </a>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
}
