"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSql } from "@/db";
import { normalizeWebsiteUrl } from "@/lib/website";
import { getServiceAccess } from "./access";

/** A member changes what the directory shows about them. The member id comes from the session only. */
export async function saveDirectorySettings(formData: FormData): Promise<void> {
  const { memberId, allowed } = await getServiceAccess("/portal/direktori");
  if (!allowed || !memberId) throw new Error("An active membership is needed to change your directory entry.");
  const websiteUrl = normalizeWebsiteUrl(formData.get("websiteUrl"));

  await getSql()(
    `UPDATE members
        SET directory_show_email = $2,
            directory_show_phone = $3,
            directory_show_address = $4,
            website_url = $5
      WHERE id = $1`,
    [
      memberId,
      formData.get("showEmail") === "on",
      formData.get("showPhone") === "on",
      formData.get("showAddress") === "on",
      websiteUrl,
    ],
  );

  revalidatePath("/portal/direktori");
  redirect("/portal/direktori?saved=1");
}
