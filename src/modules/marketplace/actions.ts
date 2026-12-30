"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { marketplaceListings, marketplaceInquiries } from "@/db/schema-ecosystem";
import { createListingSchema, createInquirySchema } from "./validation";

export async function createMarketplaceListing(
  memberId: string,
  formData: FormData,
) {
  const parsed = createListingSchema.safeParse({
    listingType: formData.get("listingType"),
    title: formData.get("title"),
    category: formData.get("category"),
    priceRm: formData.get("priceRm"),
    location: formData.get("location"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Data tidak sah" };
  }

  const [created] = await getDb()
    .insert(marketplaceListings)
    .values({
      memberId,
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

export async function closeMarketplaceListing(listingId: string) {
  await getDb()
    .update(marketplaceListings)
    .set({ status: "CLOSED", updatedAt: new Date() })
    .where(eq(marketplaceListings.id, listingId));

  revalidatePath("/portal/marketplace");
  return { ok: true as const };
}

export async function submitMarketplaceInquiry(
  senderMemberId: string,
  formData: FormData,
) {
  const parsed = createInquirySchema.safeParse({
    listingId: formData.get("listingId"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Mesej tidak sah" };
  }

  const [inquiry] = await getDb()
    .insert(marketplaceInquiries)
    .values({
      listingId: parsed.data.listingId,
      senderMemberId,
      message: parsed.data.message,
    })
    .returning();

  revalidatePath("/portal/marketplace");
  return { ok: true as const, data: inquiry };
}
