import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import { eq } from "drizzle-orm";
import { getDb, getSql } from "../../src/db";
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
    topics: "catering, halal food, corporate events, meetings",
    imageUrl: "/marketplace-sample-catering.svg",
  },
  {
    listingType: "TAWARAN",
    title: "[SAMPLE] Web and Mobile App Development",
    category: "TEKNOLOGI",
    priceRm: "5000.00",
    location: "Kedah",
    description: "Custom business websites and mobile applications for SMEs.",
    topics: "technology, websites, mobile apps, software, digital transformation",
    imageUrl: "/marketplace-sample-technology.svg",
  },
  {
    listingType: "MENCARI",
    title: "[SAMPLE] Wholesale Office Supplies",
    category: "PEMBEKALAN",
    priceRm: null,
    location: "Sungai Petani",
    description: "Seeking competitive bulk pricing for stationery and office supplies.",
    topics: "office supplies, stationery, procurement, wholesale",
    imageUrl: "/marketplace-sample-office.svg",
  },
  {
    listingType: "TAWARAN",
    title: "[SAMPLE] Event Equipment Rental",
    category: "PERSIARAN",
    priceRm: "1200.00",
    location: "Pendang",
    description: "Tent, table, chair and sound system rentals for community events.",
    topics: "events, tent rental, chairs, tables, sound system",
    imageUrl: "/marketplace-sample-events.svg",
  },
  {
    listingType: "MENCARI",
    title: "[SAMPLE] Logistics and Delivery Partner",
    category: "LOGISTIK",
    priceRm: null,
    location: "Seluruh Kedah",
    description: "Looking for a reliable delivery partner for regular local routes.",
    topics: "logistics, delivery, transport, Kedah routes",
    imageUrl: "/marketplace-sample-logistics.svg",
  },
  {
    listingType: "TAWARAN",
    title: "[SAMPLE] Professional Training Programs",
    category: "LATIHAN",
    priceRm: "1800.00",
    location: "Alor Setar",
    description: "Leadership, customer service and workplace safety training programs.",
    topics: "training, leadership, customer service, workplace safety",
    imageUrl: "/marketplace-sample-training.svg",
  },
] as const;

async function main() {
  const db = getDb();
  const sql = getSql();
  await sql`ALTER TABLE marketplace_listings ADD COLUMN IF NOT EXISTS image_url text`;
  await sql`ALTER TABLE marketplace_listings ALTER COLUMN member_id DROP NOT NULL`;
  await sql`ALTER TABLE marketplace_listings ADD COLUMN IF NOT EXISTS author_user_id uuid REFERENCES users(id) ON DELETE SET NULL`;
  await sql`ALTER TABLE marketplace_listings ADD COLUMN IF NOT EXISTS topics text NOT NULL DEFAULT ''`;
  await sql`CREATE TABLE IF NOT EXISTS marketplace_listing_images (
    listing_id uuid PRIMARY KEY REFERENCES marketplace_listings(id) ON DELETE CASCADE,
    content_type text NOT NULL,
    image_data text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  )`;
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
      const imageUrl = "imageUrl" in sample ? sample.imageUrl : null;
      const topics = "topics" in sample ? sample.topics : "";
      if (imageUrl) {
        await db.update(marketplaceListings)
          .set({ imageUrl, topics })
          .where(eq(marketplaceListings.id, existing.id));
      }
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
      topics: "topics" in sample ? sample.topics : "",
      imageUrl: "imageUrl" in sample ? sample.imageUrl : null,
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
