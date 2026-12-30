import Link from "next/link";

export default async function AdminBuletinPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#002060]">Bulletin management</h1>
          <p className="text-sm text-slate-600">
            Manage news and announcements from the <code>src/modules/bulletin</code> module.
          </p>
        </div>
        <Link
          href="/portal/buletin"
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          View portal
        </Link>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        Connect the query function from <code>@/modules/bulletin/queries</code> and
        server actions from <code>@/modules/bulletin/actions</code> here.
      </div>
    </div>
  );
}
