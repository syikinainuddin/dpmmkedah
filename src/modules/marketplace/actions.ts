"use server";

import { revalidatePath } from "next/cache";
import { and, eq, or } from "drizzle-orm";
import { getDb } from "@/db";
import { marketplaceListings, marketplaceListingImages, marketplaceInquiries } from "@/db/schema-ecosystem";
import { hasValidImageSignature, isProfilePhotoType, MAX_PROFILE_PHOTO_BYTES } from "@/modules/portal/photo";
import { requireUser } from "@/modules/auth/dal";
import { findPortalMemberId } from "@/modules/portal/queries";
import { canPostMarketplace, canRemoveMarketplaceListings } from "./permissions";
import { createListingSchema, createInquirySchema } from "./validation";

async function getCurrentAuthor() {
  const user = await requireUser("/portal/marketplace");
  if (!canPostMarketplace(user.role)) return null;
  const memberId = await findPortalMemberId(user.id, user.email);
  if (user.role === "member" && !memberId) return null;
  return { user, memberId };
}

export async function createMarketplaceListing(_previousState: unknown, formData: FormData) {
  const identity = await getCurrentAuthor();
  if (!identity) return { ok: false as const, error: "Your account is not allowed to post in the marketplace." };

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
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid data." };
  }

  const photo = formData.get("photo");
  if (photo instanceof File && photo.size > 0) {
    if (photo.size > MAX_PROFILE_PHOTO_BYTES) {
      return { ok: false as const, error: "Choose an image no larger than 3 MB." };
    }
    if (!isProfilePhotoType(photo.type)) {
      return { ok: false as const, error: "Use a JPEG, PNG or WebP image." };
    }
  }

  let photoBytes: Buffer | null = null;
  if (photo instanceof File && photo.size > 0) {
    photoBytes = Buffer.from(await photo.arrayBuffer());
    const photoType = photo.type as "image/jpeg" | "image/png" | "image/webp";
    if (!hasValidImageSignature(photoType, photoBytes)) {
      return { ok: false as const, error: "The selected file is not a valid JPEG, PNG or WebP image." };
    }
  }

  const [created] = await getDb()
    .insert(marketplaceListings)
    .values({
      memberId: identity.memberId,
      authorUserId: identity.user.id,
      listingType: parsed.data.listingType,
      title: parsed.data.title,
      category: parsed.data.category,
      priceRm: parsed.data.priceRm,
      location: parsed.data.location ?? null,
      description: parsed.data.description,
      topics: parsed.data.topics ?? "",
    })
    .returning();

  if (photo instanceof File && photo.size > 0 && photoBytes) {
    await getDb().insert(marketplaceListingImages).values({
      listingId: created.id,
      contentType: photo.type,
      imageData: photoBytes.toString("base64"),
    });
    await getDb().update(marketplaceListings)
      .set({ imageUrl: `/api/marketplace/listings/${created.id}/image` })
      .where(eq(marketplaceListings.id, created.id));
  }

  revalidatePath("/portal/marketplace");
  revalidatePath("/admin/marketplace");
  return { ok: true as const, data: created };
}

export async function closeMarketplaceListing(listingId: string, _formData: FormData): Promise<void> {
  const identity = await getCurrentAuthor();
  if (!identity) throw new Error("Your member profile could not be found.");

  await getDb()
    .update(marketplaceListings)
    .set({ status: "CLOSED", updatedAt: new Date() })
    .where(and(
      eq(marketplaceListings.id, listingId),
      or(
        eq(marketplaceListings.authorUserId, identity.user.id),
        identity.memberId
          ? eq(marketplaceListings.memberId, identity.memberId)
          : undefined,
      )!,
    ));

  revalidatePath("/portal/marketplace");
  revalidatePath("/admin/marketplace");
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
