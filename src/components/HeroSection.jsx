import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import {
  formatRating,
  getBackdropSrcSet,
  getBackdropUrl,
  getGenreNames,
  getReleaseYear,
  truncateText,
} from '../utils/movieHelpers';
import LoadingSkeleton from './LoadingSkeleton';
import ErrorMessage from './ErrorMessage';

export default function HeroSection({
  movie,
  genresMap,
  loading,
  error,
  onRetry,
}) {
  const [backdropError, setBackdropError] = useState(false);
  const [backdropLoaded, setBackdropLoaded] = useState(false);

  useEffect(() => {
    setBackdropError(false);
    setBackdropLoaded(false);
  }, [movie?.id]);

  if (loading) {
    return <LoadingSkeleton variant="hero" />;
  }

  if (error || !movie) {
    return (
      <section
        id="discover"
        className="border-b border-white/[0.08] bg-[#101114] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <ErrorMessage
            title="Featured Spotlight Unavailable"
            message={error || 'No featured film could be selected from TMDB right now.'}
            onRetry={onRetry}
          />
        </div>
      </section>
    );
  }

  const backdropUrl = getBackdropUrl(movie.backdrop_path, 'w1280');
  const backdropSrcSet = getBackdropSrcSet(movie.backdrop_path);
  const title = movie.title || movie.original_title || 'Featured Film';
  const year = getReleaseYear(movie.release_date);
  const rating = formatRating(movie.vote_average);
  const genreIds = Array.isArray(movie.genre_ids)
    ? movie.genre_ids
    : Array.isArray(movie.genres)
      ? movie.genres.map((g) => g.id)
      : [];
  const genres = getGenreNames(genreIds, genresMap, 3);
  const overview = truncateText(movie.overview, 210);

  return (
    <section
      id="discover"
      className="relative min-h-[76vh] w-full overflow-hidden border-b border-white/[0.08] bg-[#101114] sm:min-h-[84vh]"
    >
      {/* Backdrop Image */}
      {backdropUrl && !backdropError ? (
        <img
          key={movie.id}
          src={backdropUrl}
          srcSet={backdropSrcSet}
          sizes="100vw"
          alt={`${title} cinematic backdrop`}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          onLoad={() => setBackdropLoaded(true)}
          onError={() => setBackdropError(true)}
          className={`pointer-events-none select-none absolute inset-0 h-full w-full object-cover object-center brightness-[1.15] contrast-[1.03] transition-opacity duration-500 ease-out ${
            backdropLoaded ? 'opacity-95' : 'opacity-0'
          }`}
        />
      ) : (
        <div className="pointer-events-none absolute inset-0 bg-[#16181D]" />
      )}

      {/* Controlled Dark Cinematic Overlays */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101114]/95 via-[#101114]/50 via-45% to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101114] via-[#101114]/20 via-35% to-[#101114]/20" />

      {/* Content */}
      <div className="relative z-10 mx-auto flex min-h-[76vh] max-w-7xl flex-col justify-end px-5 pb-14 pt-28 sm:min-h-[84vh] sm:px-8 sm:pb-20 lg:px-12">
        <div className="max-w-2xl space-y-5">
          {/* Spotlight Label */}
          <div className="inline-flex items-center gap-2.5">
            <span className="h-[1px] w-6 bg-[#C4C9D4]" />
            <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#C4C9D4]">
              Featured / Spotlight
            </span>
          </div>

          {/* Movie Title */}
          <h1 className="font-serif text-4xl font-medium leading-[1.06] tracking-tight text-[#F5F6F8] sm:text-5xl md:text-6xl">
            {title}
          </h1>

          {/* Metadata Row */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#D4D8DF] sm:text-sm">
            <span className="font-medium text-[#F5F6F8]">{year}</span>

            {genres.length > 0 && (
              <>
                <span className="text-white/25" aria-hidden="true">•</span>
                <span className="text-[#C4C9D4]">{genres.join(' · ')}</span>
              </>
            )}

            <span className="text-white/25" aria-hidden="true">•</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#F5F6F8]">
              <Star className="h-3.5 w-3.5 fill-[#D4D8DF] text-[#D4D8DF]" />
              <span>{rating}</span>
              <span className="text-[11px] font-normal text-[#8D94A1]">TMDB</span>
            </span>
          </div>

          {/* Overview */}
          {overview && (
            <p className="max-w-xl text-sm leading-relaxed text-[#D4D8DF]/90 sm:text-base">
              {overview}
            </p>
          )}

          {/* CTA */}
          <div className="pt-2">
            <Link
              to={`/movie/${movie.id}`}
              className="group inline-flex items-center gap-3 rounded-full border border-white/25 bg-[#16181D]/85 px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#F5F6F8] transition-all duration-300 hover:border-white hover:bg-[#F5F6F8] hover:text-[#101114]"
            >
              <span>Explore Film</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
