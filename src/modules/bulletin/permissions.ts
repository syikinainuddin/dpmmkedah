import type { Role } from "@/modules/auth/roles";

export const BULLETIN_POST_ROLES: readonly Role[] = ["admin", "secretariat", "treasurer"];

export function canPostBulletin(role: Role): boolean {
  return BULLETIN_POST_ROLES.includes(role);
}
