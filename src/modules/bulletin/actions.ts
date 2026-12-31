"use server";

import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { bulletinPosts, bulletinComments } from "@/db/schema-ecosystem";
import { requireUser } from "@/modules/auth/dal";
import { canPostBulletin } from "./permissions";
import { getServiceAccess } from "@/modules/portal/access";
import { createBulletinSchema, createCommentSchema } from "./validation";

export async function createBulletinPost(_previousState: unknown, formData: FormData) {
  const user = await requireUser("/admin/buletin");
  if (!canPostBulletin(user.role)) {
    return { ok: false as const, error: "You are not allowed to publish bulletin posts." };
  }

  const parsed = createBulletinSchema.safeParse({
    category: formData.get("category"),
    title: formData.get("title"),
    body: formData.get("body"),
    eventDate: formData.get("eventDate") || null,
    eventLocation: formData.get("eventLocation") || null,
    isPinned: formData.get("isPinned") === "on",
  });

  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid data." };
  }

  const [post] = await getDb()
    .insert(bulletinPosts)
    .values({
      authorId: user.id,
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

export async function addBulletinComment(formData: FormData) {
  const { memberId, allowed } = await getServiceAccess("/portal/buletin");
  if (!allowed || !memberId) {
    return { ok: false as const, error: "An active membership is needed to comment." };
  }

  const parsed = createCommentSchema.safeParse({
    postId: formData.get("postId"),
    body: formData.get("body"),
  });

  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid comment." };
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
