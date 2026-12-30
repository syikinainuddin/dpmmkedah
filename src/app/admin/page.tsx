import Link from "next/link";

const ecosystemCards = [
  {
    title: "Marketplace",
    description: "Urus penyenaraian produk dan perkhidmatan ahli.",
    href: "/admin/marketplace",
    portalHref: "/portal/marketplace",
    cta: "Buka Marketplace",
  },
  {
    title: "Buletin",
    description: "Terbitkan pengumuman, berita dan hebahan dewan.",
    href: "/admin/buletin",
    portalHref: "/portal/buletin",
    cta: "Buka Buletin",
  },
  {
    title: "Direktori Ahli",
    description: "Carian syarikat, profil perniagaan dan rangkaian ahli.",
    href: "/admin/direktori",
    portalHref: "/portal/direktori",
    cta: "Buka Direktori",
  },
];

const coreCards = [
  { title: "Ahli", href: "/admin/members", description: "Pengurusan keahlian & profil" },
  { title: "Invois", href: "/admin/invoices", description: "Bil, bayaran & resit" },
  { title: "Notifikasi", href: "/admin/notifications", description: "Emel automatik & peringatan" },
];

export default async function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#002060]">Dashboard Utama</h1>
        <p className="mt-1 text-sm text-slate-600">
          Pusat kawalan keahlian, kewangan dan ekosistem DPMM.
        </p>
      </div>

      {/* Core Modules */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Teras
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {coreCards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#002060]"
            >
              <h3 className="text-lg font-semibold text-[#002060]">{card.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{card.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Ecosystem Modules */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Ekosistem
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {ecosystemCards.map((card) => (
            <div
              key={card.href}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <h3 className="text-lg font-semibold text-[#002060]">{card.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{card.description}</p>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <Link
                  href={card.href}
                  className="rounded-lg bg-[#002060] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#001745]"
                >
                  {card.cta}
                </Link>
                <Link
                  href={card.portalHref}
                  className="text-xs font-medium text-[#DC2626] hover:underline"
                >
                  Lihat Portal →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
