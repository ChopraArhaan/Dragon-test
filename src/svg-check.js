const ALLOWED_NS = new Set([
  'http://www.w3.org/2000/svg',
  'http://www.w3.org/1999/xlink'
]);

const VOID_OR_PI = /^[!?]/;
const TAG_RE = /<(\/?)([A-Za-z_][\w:.-]*)([^>]*)>/g;
const ATTR_URL_RE = /(?:href|xlink:href|src)\s*=\s*["']([^"']+)["']/gi;
const CSS_URL_RE = /url\(\s*["']?([^)"']+)["']?\s*\)/gi;

export function validateSvg(svg, { maxBytes = 500 * 1024 } = {}) {
  const errors = [];
  if (typeof svg !== 'string' || !svg.trim()) {
    return { ok: false, bytes: 0, errors: ['SVG is empty'] };
  }

  const bytes = Buffer.byteLength(svg, 'utf8');
  if (bytes > maxBytes) {
    errors.push(`SVG exceeds ${maxBytes} bytes (${bytes} bytes)`);
  }

  if (/<script\b/i.test(svg)) {
    errors.push('SVG contains <script> tag');
  }

  if (/\son[a-z]+\s*=/i.test(svg)) {
    errors.push('SVG contains inline on* event attribute');
  }

  // Strip XML comments and CDATA/style bodies before tag-stack check
  const stripped = svg
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '<style></style>');

  let match;
  ATTR_URL_RE.lastIndex = 0;
  while ((match = ATTR_URL_RE.exec(svg)) !== null) {
    const val = match[1].trim();
    if (/^(?:https?:|\/\/)/i.test(val) && !ALLOWED_NS.has(val)) {
      errors.push(`External URL in attribute: ${val}`);
    }
  }

  CSS_URL_RE.lastIndex = 0;
  while ((match = CSS_URL_RE.exec(svg)) !== null) {
    const val = match[1].trim();
    if (/^(?:https?:|\/\/)/i.test(val)) {
      errors.push(`External URL in CSS url(): ${val}`);
    }
  }

  // Check XML namespaces vs any stray http(s)://
  const rawUrls = svg.match(/https?:\/\/[^\s"'<>)]+/gi) || [];
  for (const url of rawUrls) {
    if (!ALLOWED_NS.has(url)) {
      errors.push(`External URL found: ${url}`);
    }
  }

  // Tag balance check for well-formed XML
  const stack = [];
  TAG_RE.lastIndex = 0;
  while ((match = TAG_RE.exec(stripped)) !== null) {
    const [full, closing, name, attrs] = match;
    if (VOID_OR_PI.test(name)) continue;
    const selfClosing = attrs.trimEnd().endsWith('/');
    if (closing) {
      const top = stack.pop();
      if (top !== name) {
        errors.push(`Mismatched closing tag </${name}> (expected </${top || 'none'}>)`);
        break;
      }
    } else if (!selfClosing) {
      stack.push(name);
    }
    // Check unquoted or malformed attributes isn't needed if we check `undefined`/`NaN`
    if (/\b(?:undefined|NaN)\b/.test(full)) {
      errors.push(`Invalid value (undefined/NaN) in <${name}>`);
    }
  }

  if (stack.length > 0) {
    errors.push(`Unclosed XML tags: ${stack.join(', ')}`);
  }

  if (!/^\s*(?:<\?xml[\s\S]*?\?>\s*)?<svg\b/.test(stripped) || !/<\/svg>\s*$/.test(stripped)) {
    errors.push('Root element must be <svg>...</svg>');
  }

  return { ok: errors.length === 0, bytes, errors };
}
