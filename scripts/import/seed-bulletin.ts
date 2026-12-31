import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import { eq } from "drizzle-orm";
import { getDb, getSql } from "../../src/db";
import { users } from "../../src/db/schema";
import { bulletinPosts } from "../../src/db/schema-ecosystem";

const samples = [
  {
    category: "PENGUMUMAN",
    title: "[SAMPLE] DPMM Kedah Annual General Meeting",
    body: "Members are invited to attend the upcoming DPMM Kedah Annual General Meeting. Please check the official notice for registration requirements and the final agenda.",
    eventDate: null,
    eventLocation: "DPMM Kedah Secretariat",
    isPinned: true,
  },
  {
    category: "ACARA",
    title: "[SAMPLE] Member Business Networking Session",
    body: "Join fellow DPMM Kedah members for a business networking session featuring member introductions, sector updates and partnership opportunities.",
    eventDate: new Date("2027-01-20T09:00:00+08:00"),
    eventLocation: "Alor Setar, Kedah",
    isPinned: false,
  },
  {
    category: "PENGUMUMAN",
    title: "[SAMPLE] Updated Member Document Submission Guidelines",
    body: "Please ensure all membership and registration documents are complete before submission. Contact the secretariat if you need clarification about required supporting documents.",
    eventDate: null,
    eventLocation: null,
    isPinned: false,
  },
  {
    category: "ACARA",
    title: "[SAMPLE] Small Business Compliance Workshop",
    body: "A practical workshop covering business licensing, contracts, workplace responsibilities and compliance considerations for member companies.",
    eventDate: new Date("2027-02-10T09:30:00+08:00"),
    eventLocation: "Sungai Petani, Kedah",
    isPinned: false,
  },
] as const;

async function main() {
  const db = getDb();
  await getSql()`SELECT 1`;

  const [author] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.role, "admin"))
    .limit(1);

  if (!author) throw new Error("No admin user found. Create or activate an admin before seeding bulletin posts.");

  let inserted = 0;
  let skipped = 0;

  for (const sample of samples) {
    const [existing] = await db
      .select({ id: bulletinPosts.id })
      .from(bulletinPosts)
      .where(eq(bulletinPosts.title, sample.title))
      .limit(1);

    if (existing) {
      skipped += 1;
      continue;
    }

    await db.insert(bulletinPosts).values({
      authorId: author.id,
      category: sample.category,
      title: sample.title,
      body: sample.body,
      eventDate: sample.eventDate,
      eventLocation: sample.eventLocation,
      isPinned: sample.isPinned,
      status: "PUBLISHED",
    });
    inserted += 1;
  }

  console.log(`Bulletin sample data: ${inserted} inserted, ${skipped} already existed.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
