// HTML helpers shared by every template.

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape text for safe use in HTML content and attributes. */
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c]);

/** Join template pieces, dropping null/false/undefined. */
export const join = (items, sep = '') => items.filter((x) => x !== null && x !== undefined && x !== false).join(sep);

/** True when a value is a placeholder like "[Date TBD]". */
export const isPlaceholder = (value) => typeof value === 'string' && /^\[.*\]$/.test(value.trim());

/** Render a value, styling placeholders so reviewers can see what's still to come. */
export const val = (value) => (isPlaceholder(value) ? `<span class="ph">${esc(value)}</span>` : esc(value));

/** Render a placeholder from plain words, e.g. ph('Member tagline — to be supplied'). */
export const ph = (words) => `<span class="ph">[${esc(words)}]</span>`;

export const initials = (name) =>
  name
    .replace(/^(Dr\.|Mr\.|Ms\.|Mrs\.)\s+/i, '')
    .replace(/,.*$/, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

/** Short name for "Send Sergio an inquiry" style copy: first name, or "Dr. Boss". */
export const callName = (name) =>
  name.startsWith('Dr. ') ? `Dr. ${name.split(/\s+/).pop()}` : name.split(/\s+/)[0].replace(/,$/, '');

export const sentence = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
