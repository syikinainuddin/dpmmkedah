import { canPostMarketplace, canRemoveMarketplaceListings } from "@/modules/marketplace/permissions";

let fail = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) fail++;
  console.log(ok ? "ok  " : "FAIL", name, ok ? "" : `got ${JSON.stringify(got)} want ${JSON.stringify(want)}`);
};

eq("admin can remove listings", canRemoveMarketplaceListings("admin"), true);
eq("secretariat can remove listings", canRemoveMarketplaceListings("secretariat"), true);
eq("member cannot remove listings", canRemoveMarketplaceListings("member"), false);
 eq("member can post listings", canPostMarketplace("member"), true);
 eq("secretariat can post listings", canPostMarketplace("secretariat"), true);
 eq("admin can post listings", canPostMarketplace("admin"), true);
 eq("treasurer cannot post listings", canPostMarketplace("treasurer"), false);
eq("treasurer cannot remove listings", canRemoveMarketplaceListings("treasurer"), false);

console.log(fail ? `\n${fail} FAILED` : "\nall checks passed");
process.exit(fail ? 1 : 0);
