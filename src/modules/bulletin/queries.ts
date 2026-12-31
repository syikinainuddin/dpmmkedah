import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { bulletinPosts, bulletinComments } from "@/db/schema-ecosystem";

export async function listBulletinPosts(category?: "PENGUMUMAN" | "ACARA") {
  const conditions = [eq(bulletinPosts.status, "PUBLISHED")];
  if (category) {
    conditions.push(eq(bulletinPosts.category, category));
  }

  return getDb()
    .select()
    .from(bulletinPosts)
    .where(and(...conditions))
    .orderBy(desc(bulletinPosts.isPinned), desc(bulletinPosts.createdAt))
    .limit(50);
}

export async function listAllBulletinPosts() {
  return getDb()
    .select()
    .from(bulletinPosts)
    .orderBy(desc(bulletinPosts.isPinned), desc(bulletinPosts.createdAt));
}

export async function listBulletinComments(postId: string) {
  return getDb()
    .select()
    .from(bulletinComments)
    .where(eq(bulletinComments.postId, postId))
    .orderBy(desc(bulletinComments.createdAt));
}
