/**
 * Debounce function calls to reduce rapid repeated invocations.
 * Used for search, filter, and refresh actions.
 */
export function debounce(fn, delay) {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), delay);
  };
}
