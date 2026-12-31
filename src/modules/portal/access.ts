import { redirect } from "next/navigation";
import { getSql } from "@/db";
import { requireUser } from "@/modules/auth/dal";
import type { SessionUser } from "@/modules/auth/session";
import { canUseMemberServices } from "./access-rules";
import { findPortalMemberId } from "./queries";

export interface ServiceAccess {
  user: SessionUser;
  memberId: string | null;
  allowed: boolean;
}

/** Checks the signed-in person's membership against the database. */
export async function getServiceAccess(nextPath: string): Promise<ServiceAccess> {
  const user = await requireUser(nextPath);
  const memberId = await findPortalMemberId(user.id, user.email);
  let status: string | null = null;
  if (memberId) {
    const [row] = await getSql()(`SELECT status FROM members WHERE id = $1`, [memberId]);
    status = row ? String(row.status) : null;
  }
  return { user, memberId, allowed: canUseMemberServices(user.role, status) };
}

/** For pages: members without an active membership are sent back to their portal home. */
export async function requireServiceAccess(nextPath: string): Promise<ServiceAccess> {
  const access = await getServiceAccess(nextPath);
  if (!access.allowed) redirect("/portal?services=inactive");
  return access;
}
