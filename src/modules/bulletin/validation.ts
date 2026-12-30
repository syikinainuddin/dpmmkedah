import { z } from "zod";

export const createBulletinSchema = z.object({
  category: z.enum(["PENGUMUMAN", "ACARA"]),
  title: z.string().trim().min(5, "Tajuk minimum 5 aksara").max(160),
  body: z.string().trim().min(10, "Isi kandungan terlalu pendek").max(5000),
  eventDate: z.string().optional().nullable(),
  eventLocation: z.string().trim().max(200).optional().nullable(),
  isPinned: z.boolean().optional().default(false),
});

export const createCommentSchema = z.object({
  postId: z.string().uuid(),
  body: z.string().trim().min(2, "Komen terlalu pendek").max(1000),
});
