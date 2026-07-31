/**
 * Minimal HTML sanitizer for rich-text stored in the database.
 *
 * Rich text is authored in the admin area, but any value that reaches the
 * browser as markup must be treated as untrusted: it is stored in a table and
 * rendered with `dangerouslySetInnerHTML`, so a single malicious row would run
 * script for every visitor. This strips everything that can execute.
 *
 * Allow-list based: unknown tags are dropped (their text content is kept),
 * every attribute except a small safe set is removed, and URL attributes must
 * use a safe scheme.
 */

const ALLOWED_TAGS = new Set([
  'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'blockquote',
  'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'a', 'span', 'div', 'hr', 'code', 'pre', 'small',
]);

const ALLOWED_ATTRS: Record<string, Set<string>> = {
  a: new Set(['href', 'title', 'target', 'rel']),
};

const SAFE_URL = /^(https?:|mailto:|tel:|\/|#)/i;

/** Removes whole elements (including their content) that can never be safe. */
const DANGEROUS_ELEMENTS =
  /<\s*(script|style|iframe|object|embed|link|meta|form|input|button|svg|math|base|template)\b[\s\S]*?(<\s*\/\s*\1\s*>|$)/gi;

const SELF_CLOSING_DANGEROUS =
  /<\s*\/?\s*(script|style|iframe|object|embed|link|meta|form|input|button|svg|math|base|template)\b[^>]*>/gi;

const COMMENTS = /<!--[\s\S]*?-->/g;

function sanitizeAttributes(tag: string, rawAttrs: string): string {
  const allowed = ALLOWED_ATTRS[tag];
  if (!allowed) return '';

  const out: string[] = [];
  const attrRe = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
  let m: RegExpExecArray | null;

  while ((m = attrRe.exec(rawAttrs)) !== null) {
    const name = m[1].toLowerCase();
    const value = (m[3] ?? m[4] ?? m[5] ?? '').trim();

    if (!allowed.has(name)) continue;
    if (name.startsWith('on')) continue;

    if (name === 'href') {
      if (!SAFE_URL.test(value)) continue;
    }

    const escaped = value.replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    out.push(`${name}="${escaped}"`);
  }

  if (tag === 'a') {
    out.push('rel="noopener noreferrer nofollow"');
  }

  return out.length ? ' ' + out.join(' ') : '';
}

export function sanitizeRichText(input: string | null | undefined): string {
  if (!input) return '';

  let html = String(input)
    .replace(COMMENTS, '')
    .replace(DANGEROUS_ELEMENTS, '')
    .replace(SELF_CLOSING_DANGEROUS, '');

  // Walk every remaining tag and rebuild it from the allow-list.
  html = html.replace(
    /<\s*(\/?)\s*([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^>])*)>/g,
    (_match, closing: string, rawTag: string, rawAttrs: string) => {
      const tag = rawTag.toLowerCase();
      if (!ALLOWED_TAGS.has(tag)) return '';
      if (closing) return `</${tag}>`;
      if (tag === 'br' || tag === 'hr') return `<${tag}>`;
      return `<${tag}${sanitizeAttributes(tag, rawAttrs)}>`;
    },
  );

  return html;
}
