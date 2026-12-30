import { z } from "zod";

export const createListingSchema = z.object({
  listingType: z.enum(["TAWARAN", "MENCARI"]),
  title: z.string().trim().min(5, "Tajuk minimum 5 aksara").max(120),
  category: z.string().trim().min(2, "Sila pilih kategori").max(60),
  priceRm: z
    .union([z.string(), z.number(), z.null(), z.undefined()])
    .transform((val) => {
      if (val === "" || val === null || val === undefined) return null;
      const num = Number(val);
      return Number.isFinite(num) && num >= 0 ? num.toFixed(2) : null;
    }),
  location: z.string().trim().max(100).optional().nullable(),
  description: z.string().trim().min(10, "Penerangan minimum 10 aksara").max(2000),
});

export const createInquirySchema = z.object({
  listingId: z.string().uuid(),
  message: z.string().trim().min(5, "Mesej terlalu pendek").max(1500),
});
