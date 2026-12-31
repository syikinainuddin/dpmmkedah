import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import { eq } from "drizzle-orm";
import { getDb } from "../../src/db";
import { members } from "../../src/db/schema";
import { marketplaceListings } from "../../src/db/schema-ecosystem";

const samples = [
  {
    listingType: "TAWARAN",
    title: "[SAMPLE] Premium Catering Services",
    category: "PERKHIDMATAN",
    priceRm: "2500.00",
    location: "Alor Setar, Kedah",
    description: "Corporate catering for meetings, seminars and private functions.",
  },
  {
    listingType: "TAWARAN",
    title: "[SAMPLE] Web and Mobile App Development",
    category: "TEKNOLOGI",
    priceRm: "5000.00",
    location: "Kedah",
    description: "Custom business websites and mobile applications for SMEs.",
  },
  {
    listingType: "MENCARI",
    title: "[SAMPLE] Wholesale Office Supplies",
    category: "PEMBEKALAN",
    priceRm: null,
    location: "Sungai Petani",
    description: "Seeking competitive bulk pricing for stationery and office supplies.",
  },
  {
    listingType: "TAWARAN",
    title: "[SAMPLE] Event Equipment Rental",
    category: "PERSIARAN",
    priceRm: "1200.00",
    location: "Pendang",
    description: "Tent, table, chair and sound system rentals for community events.",
  },
  {
    listingType: "MENCARI",
    title: "[SAMPLE] Logistics and Delivery Partner",
    category: "LOGISTIK",
    priceRm: null,
    location: "Seluruh Kedah",
    description: "Looking for a reliable delivery partner for regular local routes.",
  },
  {
    listingType: "TAWARAN",
    title: "[SAMPLE] Professional Training Programs",
    category: "LATIHAN",
    priceRm: "1800.00",
    location: "Alor Setar",
    description: "Leadership, customer service and workplace safety training programs.",
  },
] as const;

async function main() {
  const db = getDb();
  const [member] = await db
    .select({ id: members.id })
    .from(members)
    .where(eq(members.status, "active"))
    .limit(1);

  if (!member) {
    throw new Error("No active member found. Add or activate a member before seeding marketplace listings.");
  }

  let inserted = 0;
  let skipped = 0;

  for (const sample of samples) {
    const [existing] = await db
      .select({ id: marketplaceListings.id })
      .from(marketplaceListings)
      .where(eq(marketplaceListings.title, sample.title))
      .limit(1);

    if (existing) {
      skipped += 1;
      continue;
    }

    await db.insert(marketplaceListings).values({
      memberId: member.id,
      listingType: sample.listingType,
      title: sample.title,
      category: sample.category,
      priceRm: sample.priceRm,
      location: sample.location,
      description: sample.description,
      status: "ACTIVE",
    });
    inserted += 1;
  }

  console.log(`Marketplace sample data: ${inserted} inserted, ${skipped} already existed.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
