import { useCallback, useEffect, useRef, useState } from 'react';

const TMDB_MAX_PAGE = 500;

/**
 * Reusable hook for paginated / infinite-scroll movie fetching with
 * TMDB ID deduplication, abort safety, and retry handling.
 */
export function useInfiniteMovies(fetcher) {
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [loadMoreError, setLoadMoreError] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);

  const isFetchingRef = useRef(false);
  const abortControllerRef = useRef(null);

  const refetch = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  // Load page 1 whenever fetcher or reloadToken changes
  useEffect(() => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    let isActive = true;

    async function loadInitial() {
      isFetchingRef.current = true;
      setLoading(true);
      setLoadingMore(false);
      setError(null);
      setLoadMoreError(null);
      setPage(1);

      try {
        const data = await fetcher({ page: 1, signal: controller.signal });
        if (!isActive) return;

        const incoming = Array.isArray(data?.results) ? data.results : [];
        const seen = new Set();
        const unique = [];
        for (const item of incoming) {
          if (!item || item.id == null || seen.has(item.id)) continue;
          seen.add(item.id);
          unique.push(item);
        }

        const rawTotalPages =
          typeof data?.total_pages === 'number' ? data.total_pages : 1;
        const totalPages = Math.min(rawTotalPages, TMDB_MAX_PAGE);
        setMovies(unique);
        setPage(1);
        setHasMore(unique.length > 0 && 1 < totalPages);
      } catch (err) {
        if (!isActive || err.name === 'AbortError') return;
        setError(err.message || 'An unexpected error occurred while loading films.');
        setMovies([]);
        setHasMore(false);
      } finally {
        if (isActive) {
          isFetchingRef.current = false;
          setLoading(false);
        }
      }
    }

    loadInitial();

    return () => {
      isActive = false;
      abortControllerRef.current?.abort();
      isFetchingRef.current = false;
    };
  }, [fetcher, reloadToken]);

  const loadMore = useCallback(async () => {
    if (isFetchingRef.current || loading || !hasMore) return;

    const nextPage = page + 1;
    if (nextPage > TMDB_MAX_PAGE) {
      setHasMore(false);
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    isFetchingRef.current = true;
    setLoadingMore(true);
    setLoadMoreError(null);

    try {
      const data = await fetcher({ page: nextPage, signal: controller.signal });
      if (controller.signal.aborted) return;

      const incoming = Array.isArray(data?.results) ? data.results : [];
      const rawTotalPages =
        typeof data?.total_pages === 'number' ? data.total_pages : nextPage;
      const totalPages = Math.min(rawTotalPages, TMDB_MAX_PAGE);

      setMovies((prev) => {
        const seen = new Set(prev.map((m) => m.id));
        const next = [...prev];
        for (const item of incoming) {
          if (!item || item.id == null || seen.has(item.id)) continue;
          seen.add(item.id);
          next.push(item);
        }
        return next;
      });

      setPage(nextPage);
      setHasMore(incoming.length > 0 && nextPage < totalPages);
    } catch (err) {
      if (err.name === 'AbortError' || controller.signal.aborted) return;
      setLoadMoreError(err.message || 'Could not load additional films.');
    } finally {
      if (!controller.signal.aborted) {
        isFetchingRef.current = false;
        setLoadingMore(false);
      }
    }
  }, [fetcher, hasMore, loading, page]);

  return {
    movies,
    page,
    hasMore,
    loading,
    loadingMore,
    error,
    loadMoreError,
    loadMore,
    refetch,
  };
}
