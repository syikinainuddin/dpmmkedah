import Link from "next/link";
import { requireRole } from "@/modules/auth/dal";
import { searchMemberDirectory } from "@/modules/portal/directory";
import { toWhatsappUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function AdminDirektoriPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sector?: string; type?: string; location?: string }>;
}) {
  await requireRole(["admin", "secretariat", "treasurer"], "/admin/direktori");
  const params = await searchParams;
  const members = await searchMemberDirectory({
    q: params.q,
    sector: params.sector,
    businessType: params.type,
    location: params.location,
  });

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header className="flex items-center justify-between">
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
      </header>
      <form className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm font-semibold text-slate-700 lg:col-span-2">
          Name, company or email
          <input name="q" defaultValue={params.q} placeholder="Search directory" className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2.5 text-base" />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Business sector
          <input name="sector" defaultValue={params.sector} placeholder="Sector" className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2.5 text-base" />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Business type
          <input name="type" defaultValue={params.type} placeholder="Business type" className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2.5 text-base" />
        </label>
        <label className="text-sm font-semibold text-slate-700 sm:col-span-2 lg:col-span-3">
          Location
          <input name="location" defaultValue={params.location} placeholder="Town or address" className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2.5 text-base" />
        </label>
        <div className="flex items-end gap-2">
          <button type="submit" className="min-h-11 flex-1 rounded-md bg-[#002060] px-4 py-2 text-sm font-semibold text-white">Search</button>
          <Link href="/admin/direktori" className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700">Reset</Link>
        </div>
      </form>

      <p className="text-sm text-slate-600" aria-live="polite">{members.length} active member{members.length === 1 ? "" : "s"} found</p>

      {members.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No matching members found.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {members.map((member) => {
            const whatsapp = toWhatsappUrl(member.phone);
            return (
              <article key={member.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <h2 className="font-semibold text-slate-900">{member.companyName || member.fullName}</h2>
                {member.companyName && <p className="mt-0.5 text-sm text-slate-600">{member.fullName}</p>}
                <dl className="mt-3 space-y-1 text-xs text-slate-600">
                  {member.sectorName && <div><dt className="inline font-semibold">Sector:</dt> <dd className="inline">{member.sectorName}</dd></div>}
                  {member.businessTypeName && <div><dt className="inline font-semibold">Business type:</dt> <dd className="inline">{member.businessTypeName}</dd></div>}
                  {member.mailingAddress && <div><dt className="inline font-semibold">Location:</dt> <dd className="inline">{member.mailingAddress}</dd></div>}
                </dl>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                  {member.email && <a href={`mailto:${member.email}`} className="inline-flex min-h-11 items-center justify-center rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700">Email</a>}
                  {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-md bg-emerald-600 px-3 py-2 text-sm font-semibold text-white">WhatsApp</a>}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
