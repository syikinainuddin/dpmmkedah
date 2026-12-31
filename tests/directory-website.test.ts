import { normalizeWebsiteUrl } from "@/lib/website";

let fail = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  const ok = got === want;
  if (!ok) fail++;
  console.log(ok ? "ok  " : "FAIL", name, ok ? "" : `got ${JSON.stringify(got)} want ${JSON.stringify(want)}`);
};

const throws = (name: string, action: () => unknown) => {
  let didThrow = false;
  try {
    action();
  } catch {
    didThrow = true;
  }
  if (!didThrow) fail++;
  console.log(didThrow ? "ok  " : "FAIL", name);
};

eq("blank website is hidden", normalizeWebsiteUrl("  "), null);
eq("website without protocol defaults to https", normalizeWebsiteUrl("example.com"), "https://example.com/");
eq("website with port defaults to https", normalizeWebsiteUrl("example.com:8080"), "https://example.com:8080/");
eq("https website is preserved", normalizeWebsiteUrl("https://example.com/about"), "https://example.com/about");
eq("http website is allowed", normalizeWebsiteUrl("http://example.com"), "http://example.com/");
throws("javascript protocol is rejected", () => normalizeWebsiteUrl("javascript:alert(1)"));
throws("ftp protocol is rejected", () => normalizeWebsiteUrl("ftp://example.com"));
throws("credentials in website URL are rejected", () => normalizeWebsiteUrl("https://user:password@example.com"));
throws("malformed website is rejected", () => normalizeWebsiteUrl("https://"));
throws("overlong website is rejected", () => normalizeWebsiteUrl(`https://example.com/${"a".repeat(2048)}`));

console.log(fail ? `\n${fail} FAILED` : "\nall checks passed");
process.exit(fail ? 1 : 0);
