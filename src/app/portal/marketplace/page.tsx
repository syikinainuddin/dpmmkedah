import Link from "next/link";
import { requireUser } from "@/modules/auth/dal";
import { listMarketplaceListings } from "@/modules/marketplace/queries";
import { closeMarketplaceListing } from "@/modules/marketplace/actions";
import { findPortalMemberId } from "@/modules/portal/queries";
import { englishLookupLabel } from "@/lib/english-labels";
import { canPostMarketplace } from "@/modules/marketplace/permissions";
import { ListingForm } from "./listing-form";

export const dynamic = "force-dynamic";

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; q?: string }>;
}) {
  const user = await requireUser("/portal/marketplace");
  const memberId = await findPortalMemberId(user.id, user.email);
  const params = await searchParams;
  const activeType =
    params.type === "TAWARAN" || params.type === "MENCARI"
      ? params.type
      : undefined;

  const listings = await listMarketplaceListings({
    type: activeType,
    q: params.q,
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 pb-24">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#002060]">Marketplace B2B</h1>
          <p className="text-sm text-slate-600">
            A DPMM Kedah marketplace for members to post offers and requests.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/portal/marketplace"
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              !activeType ? "bg-[#002060] text-white" : "bg-slate-100 text-slate-700"
            }`}
          >
            All
          </Link>
          <Link
            href="/portal/marketplace?type=TAWARAN"
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              activeType === "TAWARAN"
                ? "bg-[#002060] text-white"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            Offers
          </Link>
          <Link
            href="/portal/marketplace?type=MENCARI"
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              activeType === "MENCARI"
                ? "bg-[#DC2626] text-white"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            Requests
          </Link>
        </div>
      </header>

      <form className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
          Search interests, topics or keywords
          <input name="q" defaultValue={params.q} placeholder="e.g. catering, technology, logistics" className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2.5 text-base" />
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Listing type
          <select name="type" defaultValue={activeType ?? ""} className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2.5 text-base">
            <option value="">All</option>
            <option value="TAWARAN">Offers</option>
            <option value="MENCARI">Requests</option>
          </select>
        </label>
        <div className="flex items-end gap-2 sm:col-span-3">
          <button type="submit" className="min-h-11 rounded-md bg-[#002060] px-4 py-2 text-sm font-semibold text-white">Search marketplace</button>
          <Link href="/portal/marketplace" className="inline-flex min-h-11 items-center justify-center rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Reset</Link>
        </div>
      </form>

      {canPostMarketplace(user.role) ? <ListingForm /> : (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Your account is not allowed to publish marketplace listings.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {listings.length === 0 ? (
          <div className="col-span-full rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            No active listings at the moment.
          </div>
        ) : (
          listings.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="space-y-2">
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={`Reference image for ${item.title}`}
                    className="mb-3 h-44 w-full rounded-lg object-cover"
                  />
                )}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      item.listingType === "TAWARAN"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-rose-50 text-[#DC2626]"
                    }`}
                  >
                    {englishLookupLabel(item.listingType)}
                  </span>
                  <span className="text-xs text-slate-500">{item.category}</span>
                </div>
                <h2 className="font-semibold text-slate-900">{item.title}</h2>
                <p className="line-clamp-3 text-sm text-slate-600">
                  {item.description}
                </p>
                {item.topics && (
                  <p className="text-xs font-medium text-[#002060]">Topics: {item.topics}</p>
                )}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>{item.location || "Kedah"}</span>
                {item.priceRm && (
                  <span className="font-semibold text-[#002060]">
                    RM {Number(item.priceRm).toLocaleString("en-MY", { minimumFractionDigits: 2 })}
                  </span>
                )}
              </div>
              {((memberId && item.memberId === memberId) || item.authorUserId === user.id) && (
                <form action={closeMarketplaceListing.bind(null, item.id)} className="mt-3">
                  <button type="submit" className="text-xs font-semibold text-slate-600 underline hover:text-red-700">
                    Close my listing
                  </button>
                </form>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
}
