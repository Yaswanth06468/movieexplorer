import { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Globe2 } from 'lucide-react';
import MovieCard from './MovieCard';
import LoadingSkeleton from './LoadingSkeleton';
import ErrorMessage from './ErrorMessage';
import SectionHeading from './SectionHeading';
import { useMovies } from '../hooks/useMovies';
import { getDiscoverMoviesByIndustry } from '../services/tmdb';
import { INDUSTRY_OPTIONS, matchesIndustry } from '../utils/movieHelpers';

const fetchHollywood = (opts) => getDiscoverMoviesByIndustry('hollywood', opts);
const fetchBollywood = (opts) => getDiscoverMoviesByIndustry('bollywood', opts);
const fetchTollywood = (opts) => getDiscoverMoviesByIndustry('tollywood', opts);

function deduplicateMovies(movies = [], industry = 'all', limit = 24) {
  const seen = new Set();
  const unique = [];
  for (const movie of movies) {
    if (!movie || movie.id == null || seen.has(movie.id)) continue;
    if (!matchesIndustry(movie, industry)) continue;
    seen.add(movie.id);
    unique.push(movie);
    if (unique.length >= limit) break;
  }
  return unique;
}

function IndustryRow({ title, subtitle, movies, loading, error, onRetry }) {
  const scrollRef = useRef(null);

  const handleScroll = (direction) => {
    if (!scrollRef.current) return;
    const distance = Math.max(scrollRef.current.clientWidth * 0.75, 320);
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-serif text-xl font-medium text-[#F5F6F8] sm:text-2xl">
            {title}
          </h3>
          <p className="text-xs text-[#8D94A1] sm:text-sm">{subtitle}</p>
        </div>

        {!loading && !error && movies.length > 0 && (
          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={() => handleScroll('left')}
              aria-label={`Scroll ${title} left`}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/[0.1] bg-[#16181D] text-[#8D94A1] transition-colors hover:border-white/30 hover:text-[#F5F6F8]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleScroll('right')}
              aria-label={`Scroll ${title} right`}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/[0.1] bg-[#16181D] text-[#8D94A1] transition-colors hover:border-white/30 hover:text-[#F5F6F8]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {loading && <LoadingSkeleton variant="row" count={6} />}

      {!loading && error && (
        <ErrorMessage
          title={`Could not load ${title}`}
          message={error}
          onRetry={onRetry}
        />
      )}

      {!loading && !error && movies.length === 0 && (
        <div className="rounded-xl border border-white/[0.08] bg-[#16181D] p-6 text-sm text-[#8D94A1]">
          No films available in this category right now.
        </div>
      )}

      {!loading && !error && movies.length > 0 && (
        <div
          ref={scrollRef}
          className="scrollbar-thin-editorial flex gap-4 overflow-x-auto pb-3 sm:gap-5"
        >
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} variant="row" />
          ))}
        </div>
      )}
    </div>
  );
}

export default function IndustryDiscovery({
  selectedIndustry: controlledIndustry,
  onSelectIndustry,
}) {
  const [internalIndustry, setInternalIndustry] = useState('all');
  const selectedIndustry = controlledIndustry ?? internalIndustry;
  const setSelectedIndustry = onSelectIndustry ?? setInternalIndustry;

  const hollywoodState = useMovies(fetchHollywood);
  const bollywoodState = useMovies(fetchBollywood);
  const tollywoodState = useMovies(fetchTollywood);

  const hollywoodMovies = useMemo(
    () => deduplicateMovies(hollywoodState.movies, 'hollywood', 24),
    [hollywoodState.movies]
  );
  const bollywoodMovies = useMemo(
    () => deduplicateMovies(bollywoodState.movies, 'bollywood', 24),
    [bollywoodState.movies]
  );
  const tollywoodMovies = useMemo(
    () => deduplicateMovies(tollywoodState.movies, 'tollywood', 24),
    [tollywoodState.movies]
  );

  const activeIndustryData = {
    hollywood: {
      title: 'Popular Hollywood Movies',
      subtitle: 'Acclaimed English-language cinema from major global studios.',
      movies: hollywoodMovies,
      loading: hollywoodState.loading,
      error: hollywoodState.error,
      onRetry: hollywoodState.refetch,
    },
    bollywood: {
      title: 'Popular Bollywood Movies',
      subtitle: 'Celebrating Hindi-language cinema from India.',
      movies: bollywoodMovies,
      loading: bollywoodState.loading,
      error: bollywoodState.error,
      onRetry: bollywoodState.refetch,
    },
    tollywood: {
      title: 'Popular Tollywood Movies',
      subtitle: 'High-impact Telugu-language cinema from India.',
      movies: tollywoodMovies,
      loading: tollywoodState.loading,
      error: tollywoodState.error,
      onRetry: tollywoodState.refetch,
    },
  };

  return (
    <section
      id="industries"
      className="scroll-mt-24 border-t border-white/[0.08] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <SectionHeading
          eyebrow="Global & Regional Cinema"
          title="Explore by Film Industry"
          subtitle="Switch between Hollywood, Bollywood, and Tollywood to discover acclaimed cinema."
          action={
            <div
              role="tablist"
              aria-label="Filter discovery by film industry"
              className="flex flex-wrap items-center gap-2"
            >
              {INDUSTRY_OPTIONS.map((option) => {
                const isActive = selectedIndustry === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedIndustry(option.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium tracking-wide transition-all duration-200 ${
                      isActive
                        ? 'border-white bg-[#F5F6F8] text-[#101114]'
                        : 'border-white/[0.1] bg-[#16181D] text-[#8D94A1] hover:border-white/30 hover:text-[#F5F6F8]'
                    }`}
                  >
                    {option.id === 'all' && <Globe2 className="h-3.5 w-3.5" />}
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          }
        />

        {selectedIndustry === 'all' ? (
          <div className="space-y-12 sm:space-y-14">
            <IndustryRow
              title="Popular Hollywood Movies"
              subtitle="English-language cinema"
              movies={hollywoodMovies}
              loading={hollywoodState.loading}
              error={hollywoodState.error}
              onRetry={hollywoodState.refetch}
            />
            <div className="h-px w-full bg-white/[0.06]" />
            <IndustryRow
              title="Popular Bollywood Movies"
              subtitle="Hindi-language cinema"
              movies={bollywoodMovies}
              loading={bollywoodState.loading}
              error={bollywoodState.error}
              onRetry={bollywoodState.refetch}
            />
            <div className="h-px w-full bg-white/[0.06]" />
            <IndustryRow
              title="Popular Tollywood Movies"
              subtitle="Telugu-language cinema"
              movies={tollywoodMovies}
              loading={tollywoodState.loading}
              error={tollywoodState.error}
              onRetry={tollywoodState.refetch}
            />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-1">
              <h3 className="font-serif text-2xl font-medium text-[#F5F6F8]">
                {activeIndustryData[selectedIndustry].title}
              </h3>
              <p className="text-sm text-[#8D94A1]">
                {activeIndustryData[selectedIndustry].subtitle}
              </p>
            </div>

            {activeIndustryData[selectedIndustry].loading && (
              <LoadingSkeleton variant="grid" count={10} />
            )}

            {!activeIndustryData[selectedIndustry].loading &&
              activeIndustryData[selectedIndustry].error && (
                <ErrorMessage
                  title={`Could not load ${activeIndustryData[selectedIndustry].title}`}
                  message={activeIndustryData[selectedIndustry].error}
                  onRetry={activeIndustryData[selectedIndustry].onRetry}
                />
              )}

            {!activeIndustryData[selectedIndustry].loading &&
              !activeIndustryData[selectedIndustry].error &&
              activeIndustryData[selectedIndustry].movies.length > 0 && (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5 lg:gap-6">
                  {activeIndustryData[selectedIndustry].movies.map((movie) => (
                    <MovieCard key={movie.id} movie={movie} variant="grid" />
                  ))}
                </div>
              )}
          </div>
        )}
      </div>
    </section>
  );
}
