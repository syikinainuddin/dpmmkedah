/** Normalizes a member-provided website address and rejects non-web protocols. */
export function normalizeWebsiteUrl(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string") throw new Error("Enter a valid website address.");

  const input = value.trim();
  if (!input) return null;
  if (input.length > 2048) throw new Error("Website addresses must be 2048 characters or fewer.");

  const hasHttpProtocol = /^https?:\/\//i.test(input);
  const hasOtherProtocol = /^[a-z][a-z\d+.-]*:/i.test(input) &&
    !hasHttpProtocol &&
    !/^[^/:]+:\d+(?:\/|$)/.test(input);
  if (hasOtherProtocol) {
    throw new Error("Website addresses must use HTTP or HTTPS.");
  }

  const withProtocol = hasHttpProtocol ? input : `https://${input}`;
  let url: URL;
  try {
    url = new URL(withProtocol);
  } catch {
    throw new Error("Enter a valid website address.");
  }

  if (
    (url.protocol !== "http:" && url.protocol !== "https:") ||
    !url.hostname ||
    url.username ||
    url.password
  ) {
    throw new Error("Website addresses must use HTTP or HTTPS and cannot include a username or password.");
  }

  return url.toString();
}
