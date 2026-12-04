// Pack choices shown on a combo pack's page. Each option is its own row in the
// products table (own price, stock, weight), so cart, checkout and shipping
// treat it like any other product. Single products use type "single".
export const PACK_GROUPS = {
  "stressdip-kit": [
    { id: "stressdip-kit", key: "combo", label: "Combo pack", note: "30 caplets + 120 g gel", unit: "30 caplets + 120 g gel" },
    { id: "stressdip-caplets", key: "caplets", label: "Caplets only", note: "30 caplets · 30 days pack", unit: "30 caplets" },
    { id: "stressdip-gel", key: "gel", label: "Gel only", note: "StressDIP Gel, 120 g", unit: "120 g" },
  ],
};

/** Which group (combo page) a product id belongs to, and its option. */
export const groupForProduct = (id) => {
  for (const [groupId, options] of Object.entries(PACK_GROUPS)) {
    const option = options.find((o) => o.id === id);
    if (option) return { groupId, option };
  }
  return null;
};

/** Link to a product: single products open their combo page with that pack selected. */
export const packHref = (id) => {
  const match = groupForProduct(id);
  if (!match) return `/product/${id}`;
  return match.option.key === "combo"
    ? `/product/${match.groupId}`
    : `/product/${match.groupId}?pack=${match.option.key}`;
};

/** Pack size shown after the MRP (kept out of the stored price so totals parse cleanly). */
export const unitFor = (id) => groupForProduct(id)?.option.unit || "";
