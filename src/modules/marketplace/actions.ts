"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { marketplaceListings, marketplaceInquiries } from "@/db/schema-ecosystem";
import { requireUser } from "@/modules/auth/dal";
import { findPortalMemberId } from "@/modules/portal/queries";
import { canRemoveMarketplaceListings } from "./permissions";
import { createListingSchema, createInquirySchema } from "./validation";

async function getCurrentMemberId() {
  const user = await requireUser("/portal/marketplace");
  const memberId = await findPortalMemberId(user.id, user.email);
  if (!memberId) return null;
  return { user, memberId };
}

export async function createMarketplaceListing(_previousState: unknown, formData: FormData) {
  const identity = await getCurrentMemberId();
  if (!identity) return { ok: false as const, error: "Your member profile could not be found." };

  const parsed = createListingSchema.safeParse({
    listingType: formData.get("listingType"),
    title: formData.get("title"),
    category: formData.get("category"),
    priceRm: formData.get("priceRm"),
    location: formData.get("location"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid data." };
  }

  const [created] = await getDb()
    .insert(marketplaceListings)
    .values({
      memberId: identity.memberId,
      listingType: parsed.data.listingType,
      title: parsed.data.title,
      category: parsed.data.category,
      priceRm: parsed.data.priceRm,
      location: parsed.data.location ?? null,
      description: parsed.data.description,
    })
    .returning();

  revalidatePath("/portal/marketplace");
  return { ok: true as const, data: created };
}

export async function closeMarketplaceListing(listingId: string, _formData: FormData): Promise<void> {
  const identity = await getCurrentMemberId();
  if (!identity) throw new Error("Your member profile could not be found.");

  await getDb()
    .update(marketplaceListings)
    .set({ status: "CLOSED", updatedAt: new Date() })
    .where(and(eq(marketplaceListings.id, listingId), eq(marketplaceListings.memberId, identity.memberId)));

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
  const identity = await getCurrentMemberId();
  if (!identity) return { ok: false as const, error: "Your member profile could not be found." };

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
