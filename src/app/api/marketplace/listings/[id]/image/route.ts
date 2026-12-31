import { NextResponse } from "next/server";
import { getServiceAccess } from "@/modules/portal/access";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { marketplaceListingImages } from "@/db/schema-ecosystem";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { allowed } = await getServiceAccess("/portal/marketplace");
  if (!allowed) return NextResponse.json({ error: "Not allowed" }, { status: 403 });

  try {
    const { id } = await params;
    const [image] = await getDb()
      .select({ contentType: marketplaceListingImages.contentType, imageData: marketplaceListingImages.imageData })
      .from(marketplaceListingImages)
      .where(eq(marketplaceListingImages.listingId, id))
      .limit(1);

    if (!image) {
      return NextResponse.json({ error: "Listing image not found" }, { status: 404 });
    }

    const bytes = Buffer.from(image.imageData.replace(/\s/g, ""), "base64");
    return new Response(bytes, {
      headers: {
        "Content-Type": image.contentType,
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Marketplace listing image read failed:", error);
    return NextResponse.json({ error: "Failed to load listing image" }, { status: 500 });
  }
}
