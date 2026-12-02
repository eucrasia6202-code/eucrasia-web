/**
 * Security utilities: input sanitization and validation.
 * Helps prevent XSS, injection, and malformed data.
 */

const MAX_STRING_LENGTH = 10_000;
const MAX_TITLE_LENGTH = 500;
const MAX_EXCERPT_LENGTH = 2_000;

/** Strip script tags, event handlers, and dangerous patterns */
export function sanitizeString(str, maxLen = MAX_STRING_LENGTH) {
  if (str == null || typeof str !== "string") return "";
  let s = str
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/data:/gi, "");
  if (s.length > maxLen) s = s.slice(0, maxLen);
  return s.trim();
}

/** Sanitize object for Supabase insert/update */
export function sanitizeForDb(obj, schema = {}) {
  if (!obj || typeof obj !== "object") return obj;
  const out = {};

  for (const [key, value] of Object.entries(obj)) {
    const rules = schema[key];
    const maxLen = rules?.maxLength ?? MAX_STRING_LENGTH;

    if (value == null) {
      out[key] = value;
      continue;
    }

    if (typeof value === "string") {
      out[key] = sanitizeString(value, maxLen);
    } else if (Array.isArray(value)) {
      out[key] = value.map((item) =>
        typeof item === "object" && item !== null
          ? sanitizeForDb(item, rules?.items || {})
          : typeof item === "string"
            ? sanitizeString(item, MAX_STRING_LENGTH)
            : item
      );
    } else if (typeof value === "object") {
      out[key] = sanitizeForDb(value, rules?.nested || {});
    } else {
      out[key] = value;
    }
  }

  return out;
}

/** Schema for blog form */
export const BLOG_SCHEMA = {
  title: { maxLength: MAX_TITLE_LENGTH },
  excerpt: { maxLength: MAX_EXCERPT_LENGTH },
  content: { maxLength: MAX_STRING_LENGTH },
  tag: { maxLength: 50 },
};

/** Schema for product form */
export const PRODUCT_SCHEMA = {
  id: { maxLength: 200 },
  title: { maxLength: MAX_TITLE_LENGTH },
  description: { maxLength: MAX_STRING_LENGTH },
  benefits: { maxLength: MAX_STRING_LENGTH },
  dosage: { maxLength: 500 },
  category: { maxLength: 200 },
  price: { maxLength: 50 },
  weight: { maxLength: 50 },
  details: {
    items: {
      title: { maxLength: 200 },
      content: { maxLength: MAX_STRING_LENGTH },
    },
  },
  expandable: {
    items: {
      title: { maxLength: 200 },
      content: { maxLength: MAX_STRING_LENGTH },
    },
  },
  carouselImages: {
    items: { maxLength: 1000 },
  },
  therapeutic_index: {
    nested: {
      title: { maxLength: MAX_TITLE_LENGTH },
      sections: {
        items: {
          heading: { maxLength: 300 },
          type: { maxLength: 20 },
          body: { maxLength: MAX_STRING_LENGTH },
        },
      },
    },
  },
};
