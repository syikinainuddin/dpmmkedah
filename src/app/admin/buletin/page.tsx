import Link from "next/link";

export default async function AdminBuletinPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#002060]">Pengurusan Buletin</h1>
          <p className="text-sm text-slate-600">
            Urus berita dan pengumuman daripada modul <code>src/modules/bulletin</code>.
          </p>
        </div>
        <Link
          href="/portal/buletin"
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Paparan Portal
        </Link>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        Sambungkan fungsi query daripada <code>@/modules/bulletin/queries</code> dan
        server actions daripada <code>@/modules/bulletin/actions</code> di sini.
      </div>
    </div>
  );
}
