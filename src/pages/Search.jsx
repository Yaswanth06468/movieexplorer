import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Film, Search as SearchIcon, X } from 'lucide-react';
import MovieCard from '../components/MovieCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorMessage from '../components/ErrorMessage';
import InfiniteScrollTrigger from '../components/InfiniteScrollTrigger';
import { searchMovies } from '../services/tmdb';
import { useDebounce } from '../hooks/useDebounce';
import {
  curateSearchResults,
  getSavedIndustry,
  INDUSTRY_OPTIONS,
  saveSelectedIndustry,
} from '../utils/movieHelpers';

const VALID_INDUSTRIES = new Set(INDUSTRY_OPTIONS.map((opt) => opt.id));
const TMDB_MAX_PAGE = 500;

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || '';
  const rawIndustry = searchParams.get('industry');
  const activeIndustry =
    rawIndustry && VALID_INDUSTRIES.has(rawIndustry)
      ? rawIndustry
      : getSavedIndustry();

  const [inputValue, setInputValue] = useState(urlQuery);
  const hasUserEditedRef = useRef(false);
  const debouncedInput = useDebounce(inputValue, 500);

  const [rawMovies, setRawMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [loadMoreError, setLoadMoreError] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);
  const isFetchingMoreRef = useRef(false);
  const loadMoreControllerRef = useRef(null);

  // Sync local input when URL changes externally (e.g., Navbar search or browser Back)
  useEffect(() => {
    hasUserEditedRef.current = false;
    setInputValue(urlQuery);
  }, [urlQuery]);

  // Sync debounced input back to URL search params only when user edited the Search page input
  useEffect(() => {
    if (!hasUserEditedRef.current) return;
    const trimmedDebounced = debouncedInput.trim();
    const trimmedUrl = urlQuery.trim();
    if (trimmedDebounced === trimmedUrl) {
      hasUserEditedRef.current = false;
      return;
    }

    const nextParams = {};
    if (trimmedDebounced) nextParams.q = trimmedDebounced;
    if (activeIndustry !== 'all') nextParams.industry = activeIndustry;

    hasUserEditedRef.current = false;
    setSearchParams(nextParams, { replace: true });
  }, [debouncedInput, urlQuery, activeIndustry, setSearchParams]);

  // Fetch page 1 whenever the URL query changes
  useEffect(() => {
    loadMoreControllerRef.current?.abort();
    isFetchingMoreRef.current = false;

    const trimmed = urlQuery.trim();
    if (!trimmed) {
      setRawMovies([]);
      setPage(1);
      setHasMore(false);
      setLoading(false);
      setLoadingMore(false);
      setError(null);
      setLoadMoreError(null);
      return undefined;
    }

    const controller = new AbortController();
    let isActive = true;

    async function runSearch() {
      setLoading(true);
      setLoadingMore(false);
      setError(null);
      setLoadMoreError(null);
      setPage(1);

      try {
        const data = await searchMovies(trimmed, { page: 1, signal: controller.signal });
        if (!isActive) return;

        const results = Array.isArray(data?.results) ? data.results : [];
        const rawTotalPages =
          typeof data?.total_pages === 'number' ? data.total_pages : 1;
        const totalPages = Math.min(rawTotalPages, TMDB_MAX_PAGE);
        setRawMovies(results);
        setPage(1);
        setHasMore(results.length > 0 && 1 < totalPages);
      } catch (err) {
        if (!isActive || err.name === 'AbortError') return;
        setError(err.message || 'Unable to search films right now.');
        setRawMovies([]);
        setHasMore(false);
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    runSearch();

    return () => {
      isActive = false;
      controller.abort();
      loadMoreControllerRef.current?.abort();
      isFetchingMoreRef.current = false;
    };
  }, [urlQuery, reloadToken]);

  const activeQuery = urlQuery.trim();

  const loadMoreSearch = useCallback(async () => {
    if (!activeQuery || isFetchingMoreRef.current || loading || !hasMore) return;

    const nextPage = page + 1;
    if (nextPage > TMDB_MAX_PAGE) {
      setHasMore(false);
      return;
    }

    const controller = new AbortController();
    loadMoreControllerRef.current = controller;
    isFetchingMoreRef.current = true;
    setLoadingMore(true);
    setLoadMoreError(null);

    try {
      const data = await searchMovies(activeQuery, {
        page: nextPage,
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;

      const incoming = Array.isArray(data?.results) ? data.results : [];
      const rawTotalPages =
        typeof data?.total_pages === 'number' ? data.total_pages : nextPage;
      const totalPages = Math.min(rawTotalPages, TMDB_MAX_PAGE);

      setRawMovies((prev) => {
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
      setLoadMoreError(err.message || 'Could not load more search results.');
    } finally {
      if (!controller.signal.aborted) {
        isFetchingMoreRef.current = false;
        setLoadingMore(false);
      }
    }
  }, [activeQuery, hasMore, loading, page]);

  // Apply authentic title-only relevance, industry filtering, quality curation & deduplication
  const movies = useMemo(() => {
    if (!activeQuery) return [];
    return curateSearchResults(rawMovies, activeQuery, {
      industry: activeIndustry,
      limit: page * 12,
    });
  }, [rawMovies, activeQuery, activeIndustry, page]);

  const handleSubmit = (e) => {
    e.preventDefault();
    hasUserEditedRef.current = false;
    const trimmed = inputValue.trim();
    const nextParams = {};
    if (trimmed) nextParams.q = trimmed;
    if (activeIndustry !== 'all') nextParams.industry = activeIndustry;
    setSearchParams(nextParams);
  };

  const handleClear = () => {
    hasUserEditedRef.current = false;
    setInputValue('');
    const nextParams = {};
    if (activeIndustry !== 'all') nextParams.industry = activeIndustry;
    setSearchParams(nextParams);
  };

  const handleIndustryChange = (industryId) => {
    saveSelectedIndustry(industryId);
    const nextParams = {};
    if (activeQuery) nextParams.q = activeQuery;
    if (industryId !== 'all') nextParams.industry = industryId;
    setSearchParams(nextParams, { replace: true });
  };

  const handleRetry = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  const activeIndustryLabel =
    INDUSTRY_OPTIONS.find((opt) => opt.id === activeIndustry)?.label || 'All';

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-[#101114] py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Top Back Link */}
        <div className="mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#8D94A1] transition-colors duration-200 hover:text-[#F5F6F8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Discover</span>
          </Link>
        </div>

        {/* Search Header, Controlled Input & Industry Filters */}
        <div className="mb-10 space-y-6 border-b border-white/[0.08] pb-8">
          <div className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C4C9D4]">
              Film Archive Search
            </p>
            <h1 className="font-serif text-3xl font-medium tracking-tight text-[#F5F6F8] sm:text-4xl md:text-5xl">
              {activeQuery ? (
                <>
                  Results for <span className="italic text-[#C4C9D4]">“{activeQuery}”</span>
                </>
              ) : (
                'Search Cinema'
              )}
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="relative max-w-2xl">
            <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8D94A1]" />
            <input
              type="search"
              value={inputValue}
              onChange={(e) => {
                hasUserEditedRef.current = true;
                setInputValue(e.target.value);
              }}
              placeholder="Search by film title..."
              aria-label="Search films by title"
              className="h-12 w-full rounded-full border border-white/[0.12] bg-[#16181D] pl-11 pr-12 text-sm text-[#F5F6F8] placeholder-[#8D94A1] transition-colors duration-200 focus:border-white/40 focus:bg-[#202127] focus:outline-none sm:text-base"
            />
            {inputValue && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear search query"
                className="absolute right-3.5 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#8D94A1] transition-colors hover:bg-white/[0.06] hover:text-[#F5F6F8]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </form>

          {/* Industry Filters */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="tablist"
              aria-label="Filter search results by film industry"
              className="flex flex-wrap items-center gap-2"
            >
              {INDUSTRY_OPTIONS.map((option) => {
                const isSelected = activeIndustry === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleIndustryChange(option.id)}
                    className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium tracking-wide transition-all duration-200 ${
                      isSelected
                        ? 'border-white bg-[#F5F6F8] text-[#101114]'
                        : 'border-white/[0.1] bg-[#16181D] text-[#8D94A1] hover:border-white/30 hover:text-[#F5F6F8]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            {activeQuery && !loading && !error && (
              <p className="text-xs tracking-wide text-[#8D94A1] sm:text-sm">
                {movies.length === 0
                  ? '0 qualifying films found'
                  : `Showing ${movies.length} curated ${
                      movies.length === 1 ? 'film' : 'films'
                    }${activeIndustry !== 'all' ? ` in ${activeIndustryLabel}` : ''}`}
              </p>
            )}
          </div>
        </div>

        {/* Results States */}
        {!activeQuery && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#16181D]/70 px-6 py-20 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#202127] text-[#D4D8DF]">
              <SearchIcon className="h-5 w-5" />
            </div>
            <h2 className="font-serif text-2xl text-[#F5F6F8]">Begin your search</h2>
            <p className="mt-2 max-w-md text-sm text-[#8D94A1]">
              Enter a film title above to explore Hollywood, Bollywood, and Tollywood cinema from
              the TMDB archive.
            </p>
          </div>
        )}

        {activeQuery && loading && <LoadingSkeleton variant="grid" count={10} />}

        {activeQuery && !loading && error && (
          <ErrorMessage
            title="Search failed"
            message={error}
            onRetry={handleRetry}
          />
        )}

        {activeQuery && !loading && !error && movies.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#16181D]/70 px-6 py-20 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-white/[0.1] bg-[#202127] text-[#8D94A1]">
              <Film className="h-5 w-5" />
            </div>
            <h2 className="font-serif text-2xl text-[#F5F6F8]">
              No highly rated films found for this search.
            </h2>
            <p className="mt-2 max-w-md text-sm text-[#8D94A1]">
              {activeIndustry !== 'all'
                ? `No qualifying ${activeIndustryLabel} films matched “${activeQuery}”. Try switching to All Movies or searching for another title.`
                : 'Try searching for another movie title — only genuine, well-rated films matching the title are displayed.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {activeIndustry !== 'all' && (
                <button
                  type="button"
                  onClick={() => handleIndustryChange('all')}
                  className="cursor-pointer rounded-full border border-white bg-[#F5F6F8] px-5 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#101114] transition-colors hover:bg-[#D4D8DF]"
                >
                  Show All Industries
                </button>
              )}
              <button
                type="button"
                onClick={handleClear}
                className="cursor-pointer rounded-full border border-white/[0.14] bg-[#202127] px-5 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#F5F6F8] transition-colors hover:border-white/35 hover:bg-white/[0.08]"
              >
                Clear Search
              </button>
            </div>
          </div>
        )}

        {activeQuery && !loading && !error && movies.length > 0 && (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5 lg:gap-6">
              {movies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} variant="grid" />
              ))}
            </div>

            <InfiniteScrollTrigger
              hasMore={hasMore}
              loadingMore={loadingMore}
              error={loadMoreError}
              onLoadMore={loadMoreSearch}
              itemCount={movies.length}
            />
          </>
        )}
      </div>
    </main>
  );
}
