import { useCallback, useEffect, useState } from 'react';

/**
 * Reusable hook for fetching movie lists from TMDB with loading, error, and abort handling.
 */
export function useMovies(fetcher) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);

  const refetch = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    async function loadMovies() {
      setLoading(true);
      setError(null);

      try {
        const data = await fetcher({ signal: controller.signal });
        if (!isActive) return;

        const results = Array.isArray(data?.results) ? data.results : [];
        setMovies(results);
      } catch (err) {
        if (!isActive || err.name === 'AbortError') return;
        setError(err.message || 'An unexpected error occurred while loading films.');
        setMovies([]);
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    loadMovies();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [fetcher, reloadToken]);

  return { movies, loading, error, refetch };
}
