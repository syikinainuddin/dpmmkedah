"use server";

import { revalidatePath } from "next/cache";
import { and, eq, ne, or } from "drizzle-orm";
import { getDb } from "@/db";
import { marketplaceListings, marketplaceListingImages, marketplaceInquiries } from "@/db/schema-ecosystem";
import { hasValidImageSignature, isProfilePhotoType, MAX_PROFILE_PHOTO_BYTES } from "@/modules/portal/photo";
import { requireUser } from "@/modules/auth/dal";
import { redirect } from "next/navigation";
import { getServiceAccess } from "@/modules/portal/access";
import { canPostMarketplace, canRemoveMarketplaceListings } from "./permissions";
import { createListingSchema, createInquirySchema } from "./validation";

async function getCurrentAuthor() {
  const { user, memberId, allowed } = await getServiceAccess("/portal/marketplace");
  if (!allowed || !canPostMarketplace(user.role)) return null;
  return { user, memberId };
}

type Identity = NonNullable<Awaited<ReturnType<typeof getCurrentAuthor>>>;

/** The listing, only if it belongs to this person. */
function ownListing(listingId: string, identity: Identity) {
  return and(
    eq(marketplaceListings.id, listingId),
    or(
      eq(marketplaceListings.authorUserId, identity.user.id),
      identity.memberId ? eq(marketplaceListings.memberId, identity.memberId) : undefined,
    ),
  );
}

async function readListingForm(formData: FormData) {
  const parsed = createListingSchema.safeParse({
    listingType: formData.get("listingType"),
    title: formData.get("title"),
    category: formData.get("category"),
    priceRm: formData.get("priceRm"),
    location: formData.get("location"),
    description: formData.get("description"),
    topics: formData.get("topics"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data." };
  }

  const values = {
    listingType: parsed.data.listingType,
    title: parsed.data.title,
    category: parsed.data.category,
    priceRm: parsed.data.priceRm,
    location: parsed.data.location ?? null,
    description: parsed.data.description,
    topics: parsed.data.topics ?? "",
  };

  const photo = formData.get("photo");
  if (!(photo instanceof File) || photo.size === 0) return { values, image: null };
  if (photo.size > MAX_PROFILE_PHOTO_BYTES) return { error: "Choose an image no larger than 3 MB." };
  if (!isProfilePhotoType(photo.type)) return { error: "Use a JPEG, PNG or WebP image." };
  const bytes = Buffer.from(await photo.arrayBuffer());
  if (!hasValidImageSignature(photo.type, bytes)) {
    return { error: "The selected file is not a valid JPEG, PNG or WebP image." };
  }
  return { values, image: { contentType: photo.type, imageData: bytes.toString("base64") } };
}

async function saveListingImage(listingId: string, image: { contentType: string; imageData: string }) {
  await getDb()
    .insert(marketplaceListingImages)
    .values({ listingId, ...image })
    .onConflictDoUpdate({
      target: marketplaceListingImages.listingId,
      set: { ...image, updatedAt: new Date() },
    });
  // The version number makes browsers fetch a replaced photo instead of showing the cached one.
  await getDb()
    .update(marketplaceListings)
    .set({ imageUrl: `/api/marketplace/listings/${listingId}/image?v=${Date.now()}` })
    .where(eq(marketplaceListings.id, listingId));
}

function refreshMarketplace() {
  revalidatePath("/portal/marketplace");
  revalidatePath("/admin/marketplace");
}

const NOT_ALLOWED = "An active membership is needed to post in the marketplace.";

export async function createMarketplaceListing(_previousState: unknown, formData: FormData) {
  const identity = await getCurrentAuthor();
  if (!identity) return { ok: false as const, error: NOT_ALLOWED };

  const form = await readListingForm(formData);
  if (!form.values) return { ok: false as const, error: form.error };

  const [created] = await getDb()
    .insert(marketplaceListings)
    .values({ memberId: identity.memberId, authorUserId: identity.user.id, ...form.values })
    .returning();
  if (form.image) await saveListingImage(created.id, form.image);

  refreshMarketplace();
  return { ok: true as const, data: created };
}

/** Owners may edit their active or closed listings, never one that staff removed. */
export async function updateMarketplaceListing(listingId: string, _previousState: unknown, formData: FormData) {
  const identity = await getCurrentAuthor();
  if (!identity) return { ok: false as const, error: NOT_ALLOWED };

  const form = await readListingForm(formData);
  if (!form.values) return { ok: false as const, error: form.error };

  const [updated] = await getDb()
    .update(marketplaceListings)
    .set({ ...form.values, updatedAt: new Date() })
    .where(and(ownListing(listingId, identity), ne(marketplaceListings.status, "REMOVED")))
    .returning({ id: marketplaceListings.id });
  if (!updated) return { ok: false as const, error: "This listing can no longer be edited." };
  if (form.image) await saveListingImage(updated.id, form.image);

  refreshMarketplace();
  redirect("/portal/marketplace");
}

/** Moves the owner's listing between ACTIVE and CLOSED. A REMOVED listing never matches. */
async function setOwnListingStatus(listingId: string, from: "ACTIVE" | "CLOSED", to: "ACTIVE" | "CLOSED") {
  const identity = await getCurrentAuthor();
  if (!identity) throw new Error(NOT_ALLOWED);

  await getDb()
    .update(marketplaceListings)
    .set({ status: to, updatedAt: new Date() })
    .where(and(ownListing(listingId, identity), eq(marketplaceListings.status, from)));

  refreshMarketplace();
}

export async function closeMarketplaceListing(listingId: string, _formData: FormData): Promise<void> {
  await setOwnListingStatus(listingId, "ACTIVE", "CLOSED");
}

export async function reopenMarketplaceListing(listingId: string, _formData: FormData): Promise<void> {
  await setOwnListingStatus(listingId, "CLOSED", "ACTIVE");
}

export async function removeMarketplaceListing(listingId: string, _formData: FormData): Promise<void> {
  const user = await requireUser("/admin/marketplace");
  if (!canRemoveMarketplaceListings(user.role)) {
    throw new Error("You are not allowed to delete marketplace listings.");
  }

  await getDb()
    .update(marketplaceListings)
    .set({ status: "REMOVED", updatedAt: new Date() })
    .where(eq(marketplaceListings.id, listingId));

  revalidatePath("/portal/marketplace");
  revalidatePath("/admin/marketplace");
}

export async function submitMarketplaceInquiry(formData: FormData) {
  const identity = await getCurrentAuthor();
  if (!identity?.memberId) return { ok: false as const, error: "Your member profile could not be found." };

  const parsed = createInquirySchema.safeParse({
    listingId: formData.get("listingId"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid message." };
  }

  const [inquiry] = await getDb()
    .insert(marketplaceInquiries)
    .values({
      listingId: parsed.data.listingId,
      senderMemberId: identity.memberId,
      message: parsed.data.message,
    })
    .returning();

  revalidatePath("/portal/marketplace");
  return { ok: true as const, data: inquiry };
}
