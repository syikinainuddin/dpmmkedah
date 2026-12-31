import Link from "next/link";
import { getSql } from "@/db";
import { requireServiceAccess } from "@/modules/portal/access";
import { saveDirectorySettings } from "@/modules/portal/directory-settings";
import { searchMemberDirectory } from "@/modules/portal/directory";
import { toWhatsappUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function PortalDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    sector?: string;
    type?: string;
    location?: string;
    saved?: string;
  }>;
}) {
  const { memberId } = await requireServiceAccess("/portal/direktori");
  const [settings] = memberId
    ? await getSql()(
        `SELECT directory_show_email, directory_show_phone, directory_show_address, website_url
         FROM members WHERE id = $1`,
        [memberId],
      )
    : [];
  const params = await searchParams;
  const members = await searchMemberDirectory({
    q: params.q,
    sector: params.sector,
    businessType: params.type,
    location: params.location,
  });

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 pb-24 pt-6">
      <header>
        <h1 className="text-2xl font-bold text-[#002060]">Member directory</h1>
        <p className="mt-1 text-sm text-slate-600">Search active DPMM members and contact business partners.</p>
      </header>

      {params.saved === "1" && (
        <p role="status" className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          Your directory entry has been saved.
        </p>
      )}

      {settings && (
        <form action={saveDirectorySettings} className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="font-semibold text-slate-900">My directory entry</h2>
          <p className="text-sm text-slate-600">Choose which contact details other members can see and add your website.</p>
          <label className="mt-3 block text-sm font-semibold text-slate-700">
            Website address
            <input
              name="websiteUrl"
              type="url"
              maxLength={2048}
              defaultValue={settings.website_url ?? ""}
              placeholder="https://example.com"
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2.5 text-base"
            />
            <span className="mt-1 block text-xs font-normal text-slate-500">
              Include https://. Other members will open this link in a new tab.
            </span>
          </label>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
            {([
              ["showEmail", "Email", settings.directory_show_email],
              ["showPhone", "Phone and WhatsApp", settings.directory_show_phone],
              ["showAddress", "Address", settings.directory_show_address],
            ] as const).map(([name, label, shown]) => (
              <label key={`${name}-${shown}`} className="flex min-h-11 items-center gap-2">
                <input type="checkbox" name={name} defaultChecked={Boolean(shown)} />
                {label}
              </label>
            ))}
            <button type="submit" className="min-h-11 rounded-md bg-[#002060] px-4 py-2 text-sm font-semibold text-white">Save</button>
          </div>
        </form>
      )}

      <form className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm font-semibold text-slate-700 lg:col-span-2">
          Name, company or email
          <input name="q" defaultValue={params.q} placeholder="Search directory" className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2.5 text-base" />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Business sector
          <input name="sector" defaultValue={params.sector} placeholder="e.g. Construction" className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2.5 text-base" />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Business type
          <input name="type" defaultValue={params.type} placeholder="e.g. Contractor" className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2.5 text-base" />
        </label>
        <label className="text-sm font-semibold text-slate-700 sm:col-span-2 lg:col-span-3">
          Location
          <input name="location" defaultValue={params.location} placeholder="Town or address" className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2.5 text-base" />
        </label>
        <div className="flex items-end gap-2">
          <button type="submit" className="min-h-11 flex-1 rounded-md bg-[#002060] px-4 py-2 text-sm font-semibold text-white">Search</button>
          <Link href="/portal/direktori" className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700">Reset</Link>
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
                  {member.email && (
                    <a href={`mailto:${member.email}`} className="inline-flex min-h-11 items-center justify-center rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700">Email</a>
                  )}
                  {whatsapp && (
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-md bg-emerald-600 px-3 py-2 text-sm font-semibold text-white">WhatsApp</a>
                  )}
                  {member.websiteUrl && (
                    <a
                      href={member.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit ${member.companyName || member.fullName}'s website (opens in a new tab)`}
                      className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#002060] px-3 py-2 text-sm font-semibold text-white"
                    >
                      Visit website
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
