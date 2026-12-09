// Where to send the user after signing in. Login links carry the page they
// came from as ?callbackUrl=..., which anyone can edit, so only paths on this
// site are allowed. Otherwise a link like /login?callbackUrl=https://evil.example
// would send users to another site right after they log in (an "open
// redirect"), which is a common phishing trick.
export function safeRedirectPath(
  value: string | string[] | null | undefined,
  fallback = "/dashboard"
): string {
  if (typeof value !== "string" || !value.startsWith("/")) return fallback;

  // Let the URL parser decide, like the browser will: "//evil.example",
  // "/\evil.example" and "/<tab>/evil.example" all look like paths but
  // resolve to another site. Anything that leaves this placeholder origin
  // is rejected.
  const base = "http://placeholder.invalid";
  let url: URL;
  try {
    url = new URL(value, base);
  } catch {
    return fallback;
  }
  if (url.origin !== base) return fallback;

  return url.pathname + url.search + url.hash;
}
