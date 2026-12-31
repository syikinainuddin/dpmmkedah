import Link from "next/link";
import { requireRole } from "@/modules/auth/dal";
import { removeMarketplaceListing } from "@/modules/marketplace/actions";
import { listAllMarketplaceListings } from "@/modules/marketplace/queries";

export default async function AdminMarketplacePage() {
  await requireRole(["admin", "secretariat"], "/admin/marketplace");
  const listings = await listAllMarketplaceListings();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#002060]">Marketplace management</h1>
          <p className="text-sm text-slate-600">Review member listings and remove posts that violate DPMM policy or the law.</p>
        </div>
        <Link href="/portal/marketplace" className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
          View portal
        </Link>
      </div>

      <div className="space-y-3">
        {listings.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">No marketplace listings found.</div>
        ) : listings.map((item) => (
          <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold">{item.status}</span>
                  <span className="text-slate-500">{item.listingType}</span>
                </div>
                <h2 className="mt-1 font-semibold text-slate-900">{item.title}</h2>
                <p className="text-sm text-slate-600">{item.description}</p>
              </div>
              {item.status !== "REMOVED" && (
                <form action={removeMarketplaceListing.bind(null, item.id)}>
                  <button type="submit" className="rounded-md border border-red-300 px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-50">
                    Delete listing
                  </button>
                </form>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
