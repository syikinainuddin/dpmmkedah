import { NextResponse } from "next/server";
import { getServiceAccess } from "@/modules/portal/access";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { bulletinPosts } from "@/db/schema-ecosystem";

function escapeCalendarText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function formatIcsDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { allowed } = await getServiceAccess("/portal/buletin");
  if (!allowed) return NextResponse.json({ error: "Not allowed" }, { status: 403 });

  try {
    const { id } = await params;
    const [post] = await getDb()
      .select()
      .from(bulletinPosts)
      .where(eq(bulletinPosts.id, id))
      .limit(1);

    if (!post || post.status !== "PUBLISHED" || post.category !== "ACARA" || !post.eventDate) {
      return NextResponse.json({ error: "Calendar event not found" }, { status: 404 });
    }

    const start = new Date(post.eventDate);
    if (Number.isNaN(start.getTime())) {
      return NextResponse.json({ error: "Invalid event date" }, { status: 400 });
    }

    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const stamp = new Date();
    const uid = `${post.id}@dpmmkedah.vercel.app`;
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//DPMM Kedah//Bulletin//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTAMP:${formatIcsDate(stamp)}`,
      `DTSTART:${formatIcsDate(start)}`,
      `DTEND:${formatIcsDate(end)}`,
      `SUMMARY:${escapeCalendarText(post.title)}`,
      `DESCRIPTION:${escapeCalendarText(post.body)}`,
      post.eventLocation ? `LOCATION:${escapeCalendarText(post.eventLocation)}` : null,
      "STATUS:CONFIRMED",
      "END:VEVENT",
      "END:VCALENDAR",
    ].filter(Boolean);

    const calendar = `${lines.join("\r\n")}\r\n`;
    const safeName = post.title.toLowerCase().replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "dpmm-event";

    return new Response(calendar, {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": `attachment; filename="${safeName}.ics"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Bulletin calendar export failed:", error);
    return NextResponse.json({ error: "Failed to create calendar event" }, { status: 500 });
  }
}
