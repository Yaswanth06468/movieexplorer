import { useCallback, useEffect, useMemo, useState } from 'react';
import { Compass, Eye, Sparkles } from 'lucide-react';
import HeroSection from '../components/HeroSection';
import IndustrySelector from '../components/IndustrySelector';
import MovieRow from '../components/MovieRow';
import MovieGrid from '../components/MovieGrid';
import IndustryDiscovery from '../components/IndustryDiscovery';
import SectionHeading from '../components/SectionHeading';
import { useMovies } from '../hooks/useMovies';
import { useInfiniteMovies } from '../hooks/useInfiniteMovies';
import {
  getDiscoverMoviesByIndustry,
  getMovieGenres,
  getPopularMovies,
  getTrendingMovies,
} from '../services/tmdb';
import {
  getSavedIndustry,
  INDUSTRY_OPTIONS,
  saveSelectedIndustry,
  selectFeaturedMovie,
} from '../utils/movieHelpers';

const EDITORIAL_CATEGORIES = [
  {
    index: '01',
    title: 'The Mind Benders',
    description:
      'Fractured timelines, unreliable perspectives, and cinema that lingers long after the credits.',
    icon: Eye,
  },
  {
    index: '02',
    title: 'Stories That Stay',
    description:
      'Intimate character portraits, quiet emotional weight, and unforgettable human moments.',
    icon: Sparkles,
  },
  {
    index: '03',
    title: 'Beyond Reality',
    description:
      'Visionary world-building, speculative futures, and films crafted on a mythic scale.',
    icon: Compass,
  },
];

export default function Home() {
  const [selectedIndustry, setSelectedIndustry] = useState(() => getSavedIndustry());

  const handleIndustryChange = useCallback((industryId) => {
    setSelectedIndustry(industryId);
    saveSelectedIndustry(industryId);
  }, []);

  const trendingFetcher = useCallback(
    (opts) => {
      if (selectedIndustry === 'all') {
        return getTrendingMovies(opts);
      }
      return getDiscoverMoviesByIndustry(selectedIndustry, {
        ...opts,
        page: 1,
        sortBy: 'popularity.desc',
      });
    },
    [selectedIndustry]
  );

  const popularFetcher = useCallback(
    ({ page = 1, signal } = {}) => {
      if (selectedIndustry === 'all') {
        return getPopularMovies({ page, signal });
      }
      const discoverStartPage = (page - 1) * 2 + 1;
      return getDiscoverMoviesByIndustry(selectedIndustry, {
        page: discoverStartPage,
        pagesToFetch: 2,
        sortBy: 'vote_count.desc',
        signal,
      });
    },
    [selectedIndustry]
  );

  const {
    movies: trendingMovies,
    loading: trendingLoading,
    error: trendingError,
    refetch: refetchTrending,
  } = useMovies(trendingFetcher);

  const {
    movies: popularMovies,
    hasMore: popularHasMore,
    loading: popularLoading,
    loadingMore: popularLoadingMore,
    error: popularError,
    loadMoreError: popularLoadMoreError,
    loadMore: loadMorePopular,
    refetch: refetchPopular,
  } = useInfiniteMovies(popularFetcher);

  const [genresMap, setGenresMap] = useState({});

  useEffect(() => {
    const controller = new AbortController();

    async function loadGenres() {
      try {
        const data = await getMovieGenres({ signal: controller.signal });
        if (Array.isArray(data?.genres)) {
          const map = {};
          for (const genre of data.genres) {
            map[genre.id] = genre.name;
          }
          setGenresMap(map);
        }
      } catch {
        // Fallback genre map in movieHelpers handles display gracefully
      }
    }

    loadGenres();
    return () => controller.abort();
  }, []);

  const featuredMovie = useMemo(() => {
    if (selectedIndustry === 'bollywood') {
      const dhurandhar = trendingMovies.find((m) => Number(m?.id) === 1291608);
      if (dhurandhar) return dhurandhar;
    }
    return selectFeaturedMovie(trendingMovies);
  }, [trendingMovies, selectedIndustry]);

  const activeIndustryLabel =
    INDUSTRY_OPTIONS.find((opt) => opt.id === selectedIndustry)?.label || 'All Movies';

  return (
    <main className="min-h-screen bg-[#101114]">
      {/* Movie Industry Selector */}
      <IndustrySelector
        selectedIndustry={selectedIndustry}
        onChange={handleIndustryChange}
      />

      {/* B. Cinematic Hero Section */}
      <HeroSection
        movie={featuredMovie}
        genresMap={genresMap}
        loading={trendingLoading}
        error={trendingError}
        onRetry={refetchTrending}
      />

      {/* C. Trending Movies */}
      <MovieRow
        id="trending"
        eyebrow={selectedIndustry === 'all' ? 'Weekly Spotlight' : `${activeIndustryLabel} Spotlight`}
        title={
          selectedIndustry === 'all'
            ? 'The Films Everyone Is Watching'
            : `Trending in ${activeIndustryLabel}`
        }
        subtitle="Stories making their mark right now."
        movies={trendingMovies}
        loading={trendingLoading}
        error={trendingError}
        onRetry={refetchTrending}
      />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="h-px w-full bg-white/[0.08]" />
      </div>

      {/* D. Popular Movies */}
      <MovieGrid
        id="popular"
        eyebrow={selectedIndustry === 'all' ? 'Curated Archive' : `${activeIndustryLabel} Archive`}
        title={
          selectedIndustry === 'all'
            ? 'The Essential Collection'
            : `Essential ${activeIndustryLabel} Cinema`
        }
        subtitle="Discover films worth your time."
        movies={popularMovies}
        loading={popularLoading}
        loadingMore={popularLoadingMore}
        hasMore={popularHasMore}
        error={popularError}
        loadMoreError={popularLoadMoreError}
        onLoadMore={loadMorePopular}
        onRetry={refetchPopular}
      />

      {/* Industry Discovery: Hollywood, Bollywood & Tollywood */}
      <IndustryDiscovery
        selectedIndustry={selectedIndustry}
        onSelectIndustry={handleIndustryChange}
      />

      {/* E. Editorial Discovery Section */}
      <section
        id="editorial"
        className="scroll-mt-24 border-t border-white/[0.08] bg-[#16181D]/55 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <SectionHeading
            eyebrow="Editorial Perspectives"
            title="Cinema is more than entertainment."
            subtitle="Explore future pathways into mood-driven film curation."
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
            {EDITORIAL_CATEGORIES.map((category) => {
              const Icon = category.icon;
              return (
                <article
                  key={category.index}
                  className="group flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#16181D] p-7 transition-all duration-300 hover:border-white/25 hover:bg-[#202127]/80 sm:p-8"
                >
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium tracking-[0.22em] text-[#C4C9D4]">
                        {category.index}
                      </span>
                      <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.1] bg-[#202127] text-[#8D94A1] transition-colors duration-300 group-hover:border-white/30 group-hover:text-[#F5F6F8]">
                        <Icon className="h-4 w-4" />
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <h3 className="font-serif text-2xl font-medium text-[#F5F6F8] transition-colors duration-200 group-hover:text-white">
                        {category.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#8D94A1]">
                        {category.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-8 flex items-center justify-between border-t border-white/[0.06] pt-4 text-[11px] uppercase tracking-[0.18em] text-[#8D94A1]">
                    <span>Editorial Category</span>
                    <span className="text-[#C4C9D4]">Curated</span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
