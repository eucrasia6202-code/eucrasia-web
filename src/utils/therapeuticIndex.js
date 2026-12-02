import { supabase } from "../supabaseClient";
import { therapeuticIndexData } from "../data/therapeuticIndexData";

export const TI_SECTION_TYPES = [
  { value: "text", label: "Text" },
  { value: "highlight", label: "Key info card" },
  { value: "table", label: "Table" },
];

export const emptyTherapeuticIndex = () => ({ title: "", sections: [] });

export const emptyTiSection = () => ({ heading: "", type: "text", body: "" });

export function normalizeTherapeuticIndex(ti) {
  if (!ti || typeof ti !== "object") return emptyTherapeuticIndex();
  return {
    title: typeof ti.title === "string" ? ti.title : "",
    sections: Array.isArray(ti.sections)
      ? ti.sections.map((s) => ({
          heading: s?.heading || "",
          type: TI_SECTION_TYPES.some((t) => t.value === s?.type) ? s.type : "text",
          body: s?.body || "",
        }))
      : [],
  };
}

export function hasTherapeuticIndex(ti) {
  return Boolean(ti?.sections?.some((s) => s.body?.trim() || s.heading?.trim()));
}

/** Drop empty sections so blank editor rows are not saved. */
export function cleanTherapeuticIndex(ti) {
  const normalized = normalizeTherapeuticIndex(ti);
  const sections = normalized.sections.filter((s) => s.body.trim() || s.heading.trim());
  if (!sections.length && !normalized.title.trim()) return null;
  return { title: normalized.title.trim(), sections };
}

export function getDefaultTherapeuticIndex(productId) {
  const ti = therapeuticIndexData[productId];
  return ti ? normalizeTherapeuticIndex(ti) : null;
}

/** Returns saved content from the database, or null if none / column not yet migrated. */
export async function fetchSavedTherapeuticIndex(productId) {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("therapeutic_index")
      .eq("id", productId)
      .maybeSingle();
    if (error) return null;
    return hasTherapeuticIndex(data?.therapeutic_index)
      ? normalizeTherapeuticIndex(data.therapeutic_index)
      : null;
  } catch {
    return null;
  }
}

export async function loadTherapeuticIndex(productId) {
  return (await fetchSavedTherapeuticIndex(productId)) || getDefaultTherapeuticIndex(productId);
}

export const hasDefaultTherapeuticIndex = (productId) => Boolean(therapeuticIndexData[productId]);

/**
 * Copies the bundled Therapeutic Index content into the products table for every
 * product that has nothing saved yet. Content edited from the dashboard is never overwritten.
 */
export async function syncDefaultTherapeuticIndex() {
  const ids = Object.keys(therapeuticIndexData);
  const { data, error } = await supabase
    .from("products")
    .select("id, therapeutic_index")
    .in("id", ids);
  if (error) throw error;

  const pending = (data || []).filter((row) => !hasTherapeuticIndex(row.therapeutic_index));
  const synced = [];
  const failed = [];
  for (const row of pending) {
    const { error: updateError } = await supabase
      .from("products")
      .update({ therapeutic_index: cleanTherapeuticIndex(therapeuticIndexData[row.id]) })
      .eq("id", row.id);
    (updateError ? failed : synced).push(row.id);
  }
  const existing = new Set((data || []).map((row) => row.id));
  return { synced, failed, notInDb: ids.filter((id) => !existing.has(id)) };
}

const slugify = (text, i) =>
  `ti-${i}-${text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;

/** Each headed section starts a tab; sections without a heading continue the previous tab. */
export function buildTiTabs(sections = []) {
  const tabs = [];
  sections.forEach((section, i) => {
    const heading = (section.heading || "").trim();
    if (heading || !tabs.length) {
      tabs.push({ id: slugify(heading || "overview", i), label: heading || "Overview", items: [] });
    }
    tabs[tabs.length - 1].items.push({ ...section, key: i });
  });
  return tabs;
}

/** Sections every product page is expected to have; used for the dashboard completeness check. */
export const TI_STANDARD_SECTIONS = [
  { heading: "Composition", type: "text", match: /composition|ingredients/i },
  { heading: "Dosage", type: "text", match: /dosage|method of application/i },
  { heading: "Indications", type: "text", match: /indication/i },
  { heading: "Availability", type: "text", match: /availability/i },
];

export function getMissingStandardSections(ti) {
  const headings = (ti?.sections || []).map((s) => s.heading || "");
  return TI_STANDARD_SECTIONS.filter((std) => !headings.some((h) => std.match.test(h)));
}

/** Split body text into paragraphs and bullet lists. */
export function parseTextBlocks(body = "") {
  const blocks = [];
  let list = null;
  for (const raw of body.replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    if (!line) {
      list = null;
      continue;
    }
    const bullet = line.match(/^[•\-–]\s+(.*)$/);
    const numbered = !bullet && line.match(/^\d+[.)]\s+(.*)$/);
    if (bullet || numbered) {
      const ordered = Boolean(numbered);
      if (!list || list.ordered !== ordered) {
        list = { type: "list", ordered, items: [] };
        blocks.push(list);
      }
      list.items.push((bullet || numbered)[1]);
      continue;
    }
    list = null;
    blocks.push({ type: "p", text: line });
  }
  return blocks;
}

/** Split a table body into note lines and rows ("Name | Value"). */
export function parseTableRows(body = "") {
  const notes = [];
  const rows = [];
  for (const raw of body.replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const cells = line.includes("|")
      ? line.split("|").map((c) => c.trim())
      : line.split(/\t|\s{3,}/).map((c) => c.trim()).filter(Boolean);
    if (cells.length >= 2) rows.push(cells);
    else notes.push(line);
  }
  return { notes, rows };
}

/** "Label: rest of text" -> ["Label:", "rest of text"]; otherwise [null, text]. */
export function splitLeadLabel(text) {
  const m = text.match(/^([^:.]{2,60}:)\s+(.+)$/);
  if (m) return [m[1], m[2]];
  if (text.endsWith(":") && text.length <= 80) return [text, ""];
  return [null, text];
}
