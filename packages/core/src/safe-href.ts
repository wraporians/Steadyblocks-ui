/**
 * Link safety for every Steadyblocks anchor (React + Vue).
 *
 * Component `href` props are often fed from CMS/user data, so an unchecked
 * `javascript:`/`data:` URL would execute in the page origin on click.
 * `safeHref` is an allowlist, not a blocklist: relative URLs and the
 * http/https/mailto/tel/sms schemes pass through, everything else with a
 * scheme is dropped (the anchor renders without an href and cannot
 * navigate). Browsers strip tabs/newlines inside URLs and ignore leading
 * control characters before scheme matching, so detection does the same —
 * `java\tscript:` and ` javascript:` must not slip past.
 */
export const safeHrefSchemes = ["http", "https", "mailto", "tel", "sms"] as const;
export type SafeHrefScheme = (typeof safeHrefSchemes)[number];

export function safeHref(href?: string | null): string | undefined {
  if (!href) return undefined;
  // Strip the characters browsers ignore when parsing the scheme, then
  // leading C0 controls/spaces, so obfuscated schemes are still detected.
  let cleaned = href.replace(/[\t\r\n]/g, "");
  while (cleaned.length && cleaned.charCodeAt(0) <= 0x20) cleaned = cleaned.slice(1);
  cleaned = cleaned.trim();
  if (!cleaned) return undefined;
  const scheme = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(cleaned)?.[1]?.toLowerCase();
  if (scheme && !(safeHrefSchemes as readonly string[]).includes(scheme)) {
    return undefined;
  }
  return cleaned;
}

/**
 * `rel` for an anchor: when `target="_blank"`, `noopener noreferrer` is
 * always present (merged with, never replacing, caller tokens) so the
 * opened page gets no `window.opener` handle and no Referer. Other targets
 * keep the caller's rel untouched.
 */
export function safeTargetRel(
  target?: string | null,
  rel?: string | null,
): string | undefined {
  const tokens = [...new Set((rel ?? "").split(/\s+/).filter(Boolean))];
  if (target === "_blank") {
    for (const token of ["noopener", "noreferrer"]) {
      if (!tokens.includes(token)) tokens.push(token);
    }
  }
  return tokens.length ? tokens.join(" ") : undefined;
}
