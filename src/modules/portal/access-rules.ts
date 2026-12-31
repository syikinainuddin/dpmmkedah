import { isStaff, type Role } from "@/modules/auth/roles";

/**
 * Who may use Marketplace, Bulletin and Directory: staff, and members whose membership is active.
 * Pending, expired and suspended members keep their portal home (to see status and invoices).
 */
export function canUseMemberServices(role: Role, memberStatus: string | null): boolean {
  return isStaff(role) || memberStatus === "active";
}
