import { z } from "zod";

export const createBulletinSchema = z.object({
  category: z.enum(["PENGUMUMAN", "ACARA"]),
  title: z.string().trim().min(5, "Title must be at least 5 characters.").max(160),
  body: z.string().trim().min(10, "Content must be at least 10 characters.").max(5000),
  eventDate: z.string().optional().nullable(),
  eventLocation: z.string().trim().max(200).optional().nullable(),
  isPinned: z.boolean().optional().default(false),
});

export const createCommentSchema = z.object({
  postId: z.string().uuid(),
  body: z.string().trim().min(2, "Comment must be at least 2 characters.").max(1000),
});
