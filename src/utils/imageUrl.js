/**
 * Get image URL for display.
 * Returns the original URL as-is. Supabase Image Transformation API
 * (/storage/v1/render/image/public/) requires Pro plan — using object/public
 * works on all plans.
 *
 * @param {string} url - Full image URL
 * @param {"thumbnail"|"card"|"detail"} type - Size preset (reserved for future Pro use)
 * @returns {string} Image URL
 */
export function getOptimizedImageUrl(url, type = "card") {
  if (!url || typeof url !== "string") return "";
  // Use original Supabase storage URL — render API is Pro-only
  return url;
}
