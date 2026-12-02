/**
 * Utility to set SEO meta tags and page title consistently.
 * @param {Object} seo - The SEO object containing title, description, and keywords.
 * @param {string} canonicalUrl - The canonical URL for the page.
 * @returns {string} - The previous document title to be restored on unmount.
 */
export const updateSEO = (seo, canonicalUrl = null) => {
  const prevTitle = document.title;
  const standardTitle = seo.shortTitle ? `${seo.shortTitle} | Eucrasia` : seo.title;
  document.title = standardTitle;

  const ensureMeta = (attr, attrVal, content) => {
    if (!content) return;
    let el = document.querySelector(`meta[${attr}="${attrVal}"]`);
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attr, attrVal);
      document.head.appendChild(el);
    }
    el.setAttribute("content", content);
  };

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
  const finalCanonical = canonicalUrl ? `${baseUrl}${canonicalUrl}` : (typeof window !== "undefined" ? window.location.href : "");

  ensureMeta("name", "description", seo.description);
  ensureMeta("name", "keywords", seo.keywords);
  ensureMeta("property", "og:title", standardTitle);
  ensureMeta("property", "og:description", seo.description);
  ensureMeta("property", "og:url", finalCanonical);
  ensureMeta("property", "og:type", seo.type || "website");
  ensureMeta("name", "twitter:card", "summary_large_image");
  ensureMeta("name", "twitter:title", standardTitle);
  ensureMeta("name", "twitter:description", seo.description);

  let linkCanonical = document.querySelector('link[rel="canonical"]');
  if (!linkCanonical) {
    linkCanonical = document.createElement("link");
    linkCanonical.rel = "canonical";
    document.head.appendChild(linkCanonical);
  }
  linkCanonical.href = finalCanonical;

  return prevTitle;
};
