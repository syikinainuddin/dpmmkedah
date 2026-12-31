import Link from "next/link";
import { notFound } from "next/navigation";
import { listOwnMarketplaceListings } from "@/modules/marketplace/queries";
import { requireServiceAccess } from "@/modules/portal/access";
import { ListingForm } from "../../listing-form";

export const dynamic = "force-dynamic";

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, memberId } = await requireServiceAccess("/portal/marketplace");
  const listing = (await listOwnMarketplaceListings(user.id, memberId)).find((item) => item.id === id);
  if (!listing) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-4 px-4 py-6 pb-24">
      <Link href="/portal/marketplace" className="text-sm font-semibold text-slate-600 underline">Back to marketplace</Link>
      <h1 className="text-2xl font-bold text-[#002060]">Edit listing</h1>
      <p className="text-sm text-slate-600">Leave the photo empty to keep the current one.</p>
      <ListingForm listing={listing} />
    </div>
  );
}
