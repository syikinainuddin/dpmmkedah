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
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Member / company</th>
                  <th className="px-4 py-3">Sector</th>
                  <th className="px-4 py-3">Business type</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {members.map((member) => {
                  const whatsapp = toWhatsappUrl(member.phone);
                  return (
                    <tr key={member.id}>
                      <td className="px-4 py-3 align-top">
                        <p className="font-semibold text-slate-900">{member.companyName || member.fullName}</p>
                        {member.companyName && <p className="text-xs text-slate-500">{member.fullName}</p>}
                      </td>
                      <td className="px-4 py-3 align-top text-slate-600">{member.sectorName || "-"}</td>
                      <td className="px-4 py-3 align-top text-slate-600">{member.businessTypeName || "-"}</td>
                      <td className="max-w-52 px-4 py-3 align-top text-slate-600">{member.mailingAddress || "-"}</td>
                      <td className="px-4 py-3 align-top">
                        <div className="flex min-w-32 flex-wrap gap-2">
                          {member.email && <a href={`mailto:${member.email}`} className="text-xs font-semibold text-[#002060] underline">Email</a>}
                          {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-emerald-700 underline">WhatsApp</a>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
