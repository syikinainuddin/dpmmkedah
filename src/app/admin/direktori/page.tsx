import Link from "next/link";

export default async function AdminDirektoriPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#002060]">Member business directory</h1>
          <p className="text-sm text-slate-600">
            Manage company profile visibility in the public and member directory.
          </p>
        </div>
        <Link
          href="/portal/direktori"
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          View portal
        </Link>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        Connect the membership query from <code>@/modules/members/queries</code> to
        display the member directory here.
      </div>
    </div>
  );
}
