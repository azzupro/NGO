/**
 * Server-side sanitization helpers for free-text user input.
 *
 * These run in addition to (not instead of) zod validation: zod checks
 * *shape* (is it a string, is it an email, is it long enough); these
 * helpers clean the *content* so control characters, stray HTML/script
 * tags, or excessively long strings can't sneak into the database and
 * later get rendered somewhere unescaped.
 */

/** Strips ASCII control characters (except newline/tab) that have no business in form input. */
function stripControlChars(input: string): string {
  // eslint-disable-next-line no-control-regex
  return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
}

/** Removes HTML tags entirely (`<script>`, `<img onerror=...>`, etc.) rather than trying to allow-list any. */
function stripHtmlTags(input: string): string {
  return input.replace(/<[^>]*>/g, '');
}

export interface SanitizeTextOptions {
  maxLength?: number;
  /** Collapse runs of whitespace into a single space. Default true. */
  collapseWhitespace?: boolean;
}

/** General-purpose sanitizer for a single-line or short free-text field (names, addresses, notes, etc.). */
export function sanitizeText(input: unknown, options: SanitizeTextOptions = {}): string {
  const { maxLength = 1000, collapseWhitespace = true } = options;
  if (typeof input !== 'string') return '';

  let value = stripControlChars(input);
  value = stripHtmlTags(value);
  if (collapseWhitespace) value = value.replace(/\s+/g, ' ');
  value = value.trim();
  if (value.length > maxLength) value = value.slice(0, maxLength);
  return value;
}

/** Sanitizer for values that may legitimately span multiple lines (e.g. descriptions, review notes). */
export function sanitizeMultilineText(input: unknown, maxLength = 5000): string {
  if (typeof input !== 'string') return '';
  let value = stripControlChars(input);
  value = stripHtmlTags(value);
  value = value.trim();
  if (value.length > maxLength) value = value.slice(0, maxLength);
  return value;
}

export function sanitizeEmail(input: unknown): string {
  if (typeof input !== 'string') return '';
  return stripControlChars(input).trim().toLowerCase().slice(0, 254);
}

/** Keeps digits, spaces, and common phone punctuation only. */
export function sanitizePhone(input: unknown): string {
  if (typeof input !== 'string') return '';
  return stripControlChars(input)
    .trim()
    .replace(/[^0-9+\-()\s]/g, '')
    .slice(0, 20);
}

/** Validates a URL is http(s) only; returns null if not (helps prevent `javascript:` etc. payloads). */
export function sanitizeUrl(input: unknown): string | null {
  if (typeof input !== 'string' || !input.trim()) return null;
  try {
    const url = new URL(input.trim());
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.toString().slice(0, 2048);
  } catch {
    return null;
  }
}
