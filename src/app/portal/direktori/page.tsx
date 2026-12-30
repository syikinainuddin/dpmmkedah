export default async function PortalDirektoriPage() {
  return (
    <div className="mx-auto max-w-md space-y-4 px-4 pb-24 pt-6">
      <div>
        <h1 className="text-xl font-bold text-[#002060]">Direktori Ahli</h1>
        <p className="text-sm text-slate-600">
          Cari syarikat, produk dan rakan niaga dalam rangkaian DPMM.
        </p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm">
        Sambungkan senarai ahli aktif di sini menggunakan query daripada{" "}
        <code>@/modules/portal/queries</code> atau <code>@/modules/members/queries</code>.
      </div>
    </div>
  );
}
