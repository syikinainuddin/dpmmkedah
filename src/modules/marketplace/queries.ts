import { and, desc, eq, ilike, or } from "drizzle-orm";
import { getDb } from "@/db";
import { marketplaceListings, marketplaceInquiries } from "@/db/schema-ecosystem";

export async function listMarketplaceListings(opts?: {
  type?: "TAWARAN" | "MENCARI";
  q?: string;
  limit?: number;
}) {
  const conditions = [eq(marketplaceListings.status, "ACTIVE")];
  if (opts?.type) {
    conditions.push(eq(marketplaceListings.listingType, opts.type));
  }
  if (opts?.q && opts.q.trim().length > 0) {
    const pattern = `%${opts.q.trim()}%`;
    conditions.push(
      or(
        ilike(marketplaceListings.title, pattern),
        ilike(marketplaceListings.category, pattern),
        ilike(marketplaceListings.description, pattern),
        ilike(marketplaceListings.location, pattern),
        ilike(marketplaceListings.topics, pattern),
      )!,
    );
  }

  return getDb()
    .select()
    .from(marketplaceListings)
    .where(and(...conditions))
    .orderBy(desc(marketplaceListings.createdAt))
    .limit(opts?.limit ?? 50);
}

export async function listAllMarketplaceListings() {
  return getDb()
    .select()
    .from(marketplaceListings)
    .orderBy(desc(marketplaceListings.createdAt));
}

export async function getListingInquiries(listingId: string) {
  return getDb()
    .select()
    .from(marketplaceInquiries)
    .where(eq(marketplaceInquiries.listingId, listingId))
    .orderBy(desc(marketplaceInquiries.createdAt));
}
