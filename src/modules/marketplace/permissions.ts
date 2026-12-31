import type { Role } from "@/modules/auth/roles";

export const MARKETPLACE_MODERATOR_ROLES: readonly Role[] = ["admin", "secretariat"];

export function canRemoveMarketplaceListings(role: Role): boolean {
  return MARKETPLACE_MODERATOR_ROLES.includes(role);
}
