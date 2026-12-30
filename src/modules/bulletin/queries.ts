import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { bulletinPosts, bulletinComments } from "@/db/schema-ecosystem";

export async function listBulletinPosts(category?: "PENGUMUMAN" | "ACARA") {
  const conditions = [eq(bulletinPosts.status, "PUBLISHED")];
  if (category) {
    conditions.push(eq(bulletinPosts.category, category));
  }

  return db
    .select()
    .from(bulletinPosts)
    .where(and(...conditions))
    .orderBy(desc(bulletinPosts.isPinned), desc(bulletinPosts.createdAt))
    .limit(50);
}

export async function listBulletinComments(postId: string) {
  return db
    .select()
    .from(bulletinComments)
    .where(eq(bulletinComments.postId, postId))
    .orderBy(desc(bulletinComments.createdAt));
}
