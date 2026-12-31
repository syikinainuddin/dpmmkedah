import type { Role } from "@/modules/auth/roles";

export const MARKETPLACE_POST_ROLES: readonly Role[] = ["member", "admin", "secretariat", "treasurer"];
export const MARKETPLACE_MODERATOR_ROLES: readonly Role[] = ["admin", "secretariat", "treasurer"];

export function canPostMarketplace(role: Role): boolean {
  return MARKETPLACE_POST_ROLES.includes(role);
}

export function canRemoveMarketplaceListings(role: Role): boolean {
  return MARKETPLACE_MODERATOR_ROLES.includes(role);
}
