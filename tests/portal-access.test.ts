import { canUseMemberServices } from "@/modules/portal/access-rules";

let fail = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  const ok = got === want;
  if (!ok) fail++;
  console.log(ok ? "ok  " : "FAIL", name);
};

eq("active member allowed", canUseMemberServices("member", "active"), true);
eq("expired member blocked", canUseMemberServices("member", "expired"), false);
eq("pending member blocked", canUseMemberServices("member", "pending"), false);
eq("suspended member blocked", canUseMemberServices("member", "suspended"), false);
eq("member with no record blocked", canUseMemberServices("member", null), false);
eq("secretariat allowed without a record", canUseMemberServices("secretariat", null), true);
eq("treasurer allowed", canUseMemberServices("treasurer", null), true);
eq("admin allowed", canUseMemberServices("admin", null), true);

console.log(fail ? `\n${fail} FAILED` : "\nall checks passed");
process.exit(fail ? 1 : 0);
