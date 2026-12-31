import { englishLookupLabel } from "../src/lib/english-labels";

let fail = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  const ok = got === want;
  if (!ok) fail++;
  console.log(ok ? "ok  " : "FAIL", name, ok ? "" : `got ${JSON.stringify(got)} want ${JSON.stringify(want)}`);
};

eq("member label", englishLookupLabel("Ahli Biasa (Individu) - Perniagaan Berlesen"), "Ordinary Member (Individual) - Licensed Business");
eq("business sector label", englishLookupLabel("SEKTOR PERDAGANGAN DAN RUNCIT"), "Trade and Retail");
eq("bulletin category label", englishLookupLabel("PENGUMUMAN"), "Announcement");
eq("marketplace listing label", englishLookupLabel("MENCARI"), "Request");
eq("unknown label is preserved", englishLookupLabel("Custom label"), "Custom label");

console.log(fail ? `\n${fail} FAILED` : "\nall checks passed");
process.exit(fail ? 1 : 0);
