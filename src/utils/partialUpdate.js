/**
 * Get only changed fields between original and updated objects.
 * Used for partial Supabase updates to reduce payload size.
 *
 * @param {object} original - Original object
 * @param {object} updated - Updated object (e.g. form data)
 * @param {string[]} [ignoreKeys] - Keys to exclude from comparison (e.g. 'id')
 * @returns {object} Object with only changed fields
 */
export function getChangedFields(original, updated, ignoreKeys = ["id"]) {
  if (!original || !updated) return updated || {};
  const changed = {};
  const keys = new Set([...Object.keys(original), ...Object.keys(updated)]);

  for (const key of keys) {
    if (ignoreKeys.includes(key)) continue;
    const origVal = original[key];
    const updVal = updated[key];

    if (isEqual(origVal, updVal)) continue;
    if (updVal === undefined) continue; // Don't send undefined

    changed[key] = updVal;
  }

  return changed;
}

function isEqual(a, b) {
  if (a === b) return true;
  if (a == null || b == null) return a === b;
  if (typeof a === "object" && typeof b === "object") {
    try {
      return JSON.stringify(a) === JSON.stringify(b);
    } catch {
      return false;
    }
  }
  return false;
}
