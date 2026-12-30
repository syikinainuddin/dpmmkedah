"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { bulletinPosts, bulletinComments } from "@/db/schema-ecosystem";
import { createBulletinSchema, createCommentSchema } from "./validation";

export async function createBulletinPost(authorId: string, formData: FormData) {
  const parsed = createBulletinSchema.safeParse({
    category: formData.get("category"),
    title: formData.get("title"),
    body: formData.get("body"),
    eventDate: formData.get("eventDate") || null,
    eventLocation: formData.get("eventLocation") || null,
    isPinned: formData.get("isPinned") === "on",
  });

  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Data tidak sah" };
  }

  const [post] = await getDb()
    .insert(bulletinPosts)
    .values({
      authorId,
      category: parsed.data.category,
      title: parsed.data.title,
      body: parsed.data.body,
      eventDate: parsed.data.eventDate ? new Date(parsed.data.eventDate) : null,
      eventLocation: parsed.data.eventLocation ?? null,
      isPinned: parsed.data.isPinned,
    })
    .returning();

  revalidatePath("/portal/buletin");
  revalidatePath("/admin/bulletin");
  return { ok: true as const, data: post };
}

export async function addBulletinComment(memberId: string, formData: FormData) {
  const parsed = createCommentSchema.safeParse({
    postId: formData.get("postId"),
    body: formData.get("body"),
  });

  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Komen tidak sah" };
  }

  const [comment] = await getDb()
    .insert(bulletinComments)
    .values({
      postId: parsed.data.postId,
      memberId,
      body: parsed.data.body,
    })
    .returning();

  revalidatePath("/portal/buletin");
  return { ok: true as const, data: comment };
}
