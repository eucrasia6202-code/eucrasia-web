import { useState, useEffect, useCallback } from "react";
import { supabase } from "../supabaseClient";
import { getCachedData, setCachedData, invalidateCache, fetchWithCoalescing } from "../utils/fetchCache";

const DEFAULT_PAGE_SIZE = 10;

/**
 * Reusable paginated fetch hook for Supabase tables.
 * @param {string} table - Table name
 * @param {string} columns - Columns to select
 * @param {object} options - { orderBy, orderAsc, filter, cacheKey, pageSize }
 * @returns {object} { data, loading, error, page, totalCount, totalPages, nextPage, prevPage, goToPage, refresh }
 */
export function usePaginatedFetch(table, columns, options = {}) {
  const {
    orderBy = "created_at",
    orderAsc = false,
    filter = {},
    cacheKey = `paginated:${table}`,
    pageSize = DEFAULT_PAGE_SIZE,
    debounceMs = 0,
    disableCache = false,
    initialPage = 1,
  } = options;

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(initialPage);
  const [totalCount, setTotalCount] = useState(0);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const fetchPage = useCallback(
    async (pageNum = 1) => {
      const from = (pageNum - 1) * pageSize;
      const to = from + pageSize - 1;

      const cacheKeyWithPage = `${cacheKey}:${pageNum}`;
      if (!disableCache) {
        const cached = getCachedData(cacheKeyWithPage);
        if (cached?.data) {
          setData(cached.data);
          setTotalCount(cached.totalCount ?? 0);
          setLoading(false);
          return;
        }
      }

      setLoading(true);
      setError(null);

      try {
        const fetchFn = async () => {
          let query = supabase
            .from(table)
            .select(columns, { count: "exact" })
            .order(orderBy, { ascending: orderAsc })
            .range(from, to);

          Object.entries(filter).forEach(([key, value]) => {
            if (value !== undefined && value !== null) query = query.eq(key, value);
          });

          const { data: result, error: err, count } = await query;

          if (err) throw err;

          return { data: result || [], totalCount: count ?? 0 };
        };

        const cacheKeyCoalesce = `${cacheKey}:fetch:${pageNum}`;
        const res = await fetchWithCoalescing(cacheKeyCoalesce, fetchFn);

        setData(res.data);
        setTotalCount(res.totalCount);
        if (!disableCache) {
          setCachedData(cacheKeyWithPage, res);
        }
      } catch (err) {
        // PGRST103 / HTTP 416: requested page is past the last row (stale saved page or filter change).
        const outOfRange =
          err?.code === "PGRST103" || err?.status === 416 || /range not satisfiable/i.test(err?.message || "");
        if (pageNum > 1 && outOfRange) {
          setPage(1);
          return;
        }
        console.error(`Error fetching ${table}:`, err);
        setError(err);
        setData([]);
      } finally {
        setLoading(false);
      }
    },
    [table, columns, orderBy, orderAsc, pageSize, cacheKey, JSON.stringify(filter)]
  );

  useEffect(() => {
    if (debounceMs <= 0) {
      fetchPage(page);
      return;
    }
    const tid = setTimeout(() => fetchPage(page), debounceMs);
    return () => clearTimeout(tid);
  }, [page, fetchPage, debounceMs]);

  const nextPage = useCallback(() => {
    setPage((p) => Math.min(p + 1, totalPages));
  }, [totalPages]);

  const prevPage = useCallback(() => {
    setPage((p) => Math.max(p - 1, 1));
  }, []);

  const goToPage = useCallback((p) => {
    setPage(Math.max(1, Math.min(p, totalPages)));
  }, [totalPages]);

  const refresh = useCallback(() => {
    invalidateCache(`${cacheKey}:`);
    fetchPage(page);
  }, [fetchPage, page, cacheKey]);

  return {
    data,
    loading,
    error,
    page,
    totalCount,
    totalPages,
    nextPage,
    prevPage,
    goToPage,
    refresh,
    setPage,
  };
}
