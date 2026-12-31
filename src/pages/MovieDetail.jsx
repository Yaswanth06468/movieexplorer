import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, BookmarkCheck, Calendar, Clock, ExternalLink, Film, Globe, Star } from 'lucide-react';
import CastRow from '../components/CastRow';
import TrailerSection from '../components/TrailerSection';
import ErrorMessage from '../components/ErrorMessage';
import { useCollection } from '../context/CollectionContext';
import { getMovieCredits, getMovieDetails, getMovieVideos } from '../services/tmdb';
import {
  formatRating,
  formatReleaseDate,
  formatRuntime,
  getBackdropSrcSet,
  getBackdropUrl,
  getLanguageName,
  getPosterUrl,
  isOfficiallyReleased,
} from '../utils/movieHelpers';

function DetailSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="border-b border-white/[0.08] bg-[#101114] pb-16 pt-10 sm:pb-24 sm:pt-14">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="mb-10 h-9 w-24 rounded-full bg-[#1C1E24]" />
          <div className="grid grid-cols-1 gap-10 md:grid-cols-[270px_1fr] lg:grid-cols-[320px_1fr] lg:gap-14">
            <div className="mx-auto aspect-[2/3] w-56 rounded-2xl bg-[#18191E] md:mx-0 md:w-full" />
            <div className="space-y-6 pt-2">
              <div className="h-4 w-48 rounded bg-[#1C1E24]" />
              <div className="h-12 w-3/4 rounded bg-[#202127] sm:h-14" />
              <div className="flex flex-wrap gap-3">
                <div className="h-6 w-24 rounded bg-[#1C1E24]" />
                <div className="h-6 w-32 rounded bg-[#1C1E24]" />
                <div className="h-6 w-20 rounded bg-[#1C1E24]" />
              </div>
              <div className="flex gap-2">
                <div className="h-7 w-20 rounded-full bg-[#1C1E24]" />
                <div className="h-7 w-24 rounded-full bg-[#1C1E24]" />
              </div>
              <div className="space-y-2.5 pt-2">
                <div className="h-4 w-full max-w-2xl rounded bg-[#18191E]" />
                <div className="h-4 w-5/6 max-w-xl rounded bg-[#18191E]" />
                <div className="h-4 w-2/3 max-w-lg rounded bg-[#18191E]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MovieDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isInCollection, toggleCollection } = useCollection();

  const [movie, setMovie] = useState(null);
  const [credits, setCredits] = useState({ cast: [], crew: [] });
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [posterError, setPosterError] = useState(false);
  const [backdropError, setBackdropError] = useState(false);
  const [backdropLoaded, setBackdropLoaded] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    setPosterError(false);
    setBackdropError(false);
    setBackdropLoaded(false);
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    async function loadMovieData() {
      setLoading(true);
      setError(null);

      try {
        const [detailsData, creditsData, videosData] = await Promise.all([
          getMovieDetails(id, { signal: controller.signal }),
          getMovieCredits(id, { signal: controller.signal }).catch(() => ({
            cast: [],
            crew: [],
          })),
          getMovieVideos(id, { signal: controller.signal }).catch(() => ({
            results: [],
          })),
        ]);

        if (!isActive) return;

        setMovie(detailsData);
        setCredits({
          cast: Array.isArray(creditsData?.cast) ? creditsData.cast : [],
          crew: Array.isArray(creditsData?.crew) ? creditsData.crew : [],
        });
        setVideos(Array.isArray(videosData?.results) ? videosData.results : []);
      } catch (err) {
        if (!isActive || err.name === 'AbortError') return;
        setError(err.message || 'Unable to load film details.');
        setMovie(null);
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    loadMovieData();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [id, reloadToken]);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const handleRetry = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#101114]">
        <DetailSkeleton />
      </main>
    );
  }

  if (error || !movie) {
    return (
      <main className="min-h-[75vh] bg-[#101114] py-16 sm:py-24">
        <div className="mx-auto max-w-4xl space-y-6 px-5 sm:px-8">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#8D94A1] transition-colors hover:text-[#F5F6F8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Go Back</span>
          </button>

          <ErrorMessage
            title="Film Unavailable"
            message={error || 'We could not find details for this film.'}
            onRetry={handleRetry}
          />

          <div>
            <Link
              to="/"
              className="inline-flex items-center rounded-full border border-white/[0.12] bg-[#18191E] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#F5F6F8] transition-colors hover:border-white/30 hover:bg-[#202127]"
            >
              Return to Discover
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const backdropUrl = getBackdropUrl(movie.backdrop_path, 'w1280');
  const backdropSrcSet = getBackdropSrcSet(movie.backdrop_path);
  const posterUrl = getPosterUrl(movie.poster_path, 'w780');
  const title = movie.title || movie.original_title || 'Untitled Film';
  const rating = formatRating(movie.vote_average);
  const runtime = formatRuntime(movie.runtime);
  const releaseDate = formatReleaseDate(movie.release_date);
  const language = getLanguageName(movie.original_language);
  const genres = Array.isArray(movie.genres) ? movie.genres : [];
  const companies = Array.isArray(movie.production_companies)
    ? movie.production_companies
    : [];
  const saved = isInCollection(movie.id);

  return (
    <main className="min-h-screen bg-[#101114] text-[#F5F6F8]">
      {/* Full-Width Cinematic Detail Hero */}
      <section className="relative flex min-h-[68vh] items-end overflow-hidden border-b border-white/[0.08] bg-[#101114] pb-14 pt-8 sm:min-h-[76vh] sm:pb-20 sm:pt-12">
        {backdropUrl && !backdropError ? (
          <img
            src={backdropUrl}
            srcSet={backdropSrcSet}
            sizes="100vw"
            alt={`${title} cinematic backdrop`}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            onLoad={() => setBackdropLoaded(true)}
            onError={() => setBackdropError(true)}
            className={`pointer-events-none select-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ease-out ${
              backdropLoaded ? 'opacity-55' : 'opacity-0'
            }`}
          />
        ) : (
          <div className="pointer-events-none absolute inset-0 bg-[#16181D]" />
        )}

        {/* Charcoal & Slate Gradient Overlays */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101114] via-[#101114]/85 to-[#101114]/40" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101114] via-[#101114]/55 to-[#101114]/70" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
          {/* Back Navigation */}
          <div className="mb-8 sm:mb-10">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/[0.12] bg-[#16181D]/85 px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] text-[#D4D8DF] backdrop-blur-sm transition-all duration-200 hover:border-white/30 hover:bg-[#202127] hover:text-[#F5F6F8]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>
          </div>

          {/* Poster & Film Information */}
          <div className="grid grid-cols-1 items-end gap-8 md:grid-cols-[260px_1fr] lg:grid-cols-[310px_1fr] lg:gap-14">
            {/* High-Resolution Poster */}
            <div className="mx-auto w-56 overflow-hidden rounded-2xl border border-white/[0.14] bg-[#18191E] shadow-[0_28px_70px_-15px_rgba(0,0,0,0.9)] transition-transform duration-500 hover:scale-[1.015] md:mx-0 md:w-full">
              {posterUrl && !posterError ? (
                <img
                  src={posterUrl}
                  alt={`${title} poster`}
                  decoding="async"
                  onError={() => setPosterError(true)}
                  className="aspect-[2/3] h-auto w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[2/3] w-full flex-col items-center justify-center gap-3 p-6 text-center">
                  <Film className="h-8 w-8 text-[#8D94A1]" />
                  <p className="font-serif text-sm text-[#D4D8DF]">{title}</p>
                </div>
              )}
            </div>

            {/* Metadata & Synopsis */}
            <div className="space-y-6 pb-1">
              <div className="space-y-3">
                {movie.tagline && (
                  <p className="font-serif text-lg italic tracking-wide text-[#C4C9D4] sm:text-xl">
                    “{movie.tagline}”
                  </p>
                )}

                <h1 className="font-serif text-4xl font-medium leading-[1.05] tracking-tight text-[#F5F6F8] sm:text-5xl lg:text-6xl">
                  {title}
                </h1>
              </div>

              {/* Clean Information Row */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 border-y border-white/[0.08] py-3.5 text-xs text-[#D4D8DF] sm:text-sm">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#F5F6F8]">
                  <Star className="h-4 w-4 fill-[#D4D8DF] text-[#D4D8DF]" />
                  <span>{rating}</span>
                  <span className="text-[11px] font-normal text-[#8D94A1]">TMDB</span>
                </span>

                <span className="h-3.5 w-px bg-white/[0.1]" aria-hidden="true" />

                <span className="inline-flex items-center gap-1.5 text-[#D4D8DF]">
                  <Calendar className="h-3.5 w-3.5 text-[#8D94A1]" />
                  <span>{releaseDate}</span>
                  {!isOfficiallyReleased(movie) && (
                    <span className="ml-1 rounded-full border border-white/20 bg-white/[0.07] px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#D4D8DF]">
                      {movie.status && movie.status !== 'Released' ? movie.status : 'Upcoming'}
                    </span>
                  )}
                </span>

                <span className="h-3.5 w-px bg-white/[0.1]" aria-hidden="true" />

                <span className="inline-flex items-center gap-1.5 text-[#D4D8DF]">
                  <Clock className="h-3.5 w-3.5 text-[#8D94A1]" />
                  <span>{runtime}</span>
                </span>

                <span className="h-3.5 w-px bg-white/[0.1]" aria-hidden="true" />

                <span className="inline-flex items-center gap-1.5 text-[#D4D8DF]">
                  <Globe className="h-3.5 w-3.5 text-[#8D94A1]" />
                  <span>{language}</span>
                </span>
              </div>

              {/* Genres */}
              {genres.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {genres.map((genre) => (
                    <span
                      key={genre.id}
                      className="rounded-full border border-white/[0.12] bg-[#16181D]/90 px-3.5 py-1 text-xs tracking-wide text-[#D4D8DF] transition-colors duration-200 hover:border-white/25 hover:text-[#F5F6F8]"
                    >
                      {genre.name}
                    </span>
                  ))}
                </div>
              )}

              {/* Add to Collection CTA */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => toggleCollection(movie)}
                  aria-pressed={saved}
                  className={`inline-flex cursor-pointer items-center gap-2.5 rounded-full border px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] transition-all duration-200 ${
                    saved
                      ? 'border-white bg-[#F5F6F8] text-[#101114] shadow-sm hover:bg-[#D4D8DF]'
                      : 'border-white/20 bg-[#16181D]/90 text-[#F5F6F8] hover:border-white/45 hover:bg-[#202127]'
                  }`}
                >
                  {saved ? (
                    <>
                      <BookmarkCheck className="h-4 w-4" />
                      <span>Added to Collection</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-4 w-4" />
                      <span>Add to Collection</span>
                    </>
                  )}
                </button>
              </div>

              {/* Overview with Readable Line Length */}
              <div className="space-y-2.5">
                <h2 className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#8D94A1]">
                  Overview
                </h2>
                <p className="max-w-[65ch] text-sm leading-[1.75] text-[#D4D8DF] sm:text-base">
                  {movie.overview || 'No synopsis is available for this film.'}
                </p>
              </div>

              {/* Production Companies & Homepage */}
              {(companies.length > 0 || movie.homepage) && (
                <div className="grid grid-cols-1 gap-5 border-t border-white/[0.08] pt-5 sm:grid-cols-2">
                  {companies.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#8D94A1]">
                        Production
                      </p>
                      <p className="text-sm leading-relaxed text-[#D4D8DF]">
                        {companies.map((c) => c.name).join(' · ')}
                      </p>
                    </div>
                  )}

                  {movie.homepage && (
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#8D94A1]">
                        Official Site
                      </p>
                      <a
                        href={movie.homepage}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F5F6F8] underline decoration-white/30 underline-offset-4 transition-colors duration-200 hover:text-[#C4C9D4] hover:decoration-white/60"
                      >
                        <span>Visit Official Homepage</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Cast & Crew */}
      <CastRow cast={credits.cast} crew={credits.crew} />

      {/* Official Trailer */}
      <TrailerSection
        movieId={movie.id}
        videos={videos}
        backdropPath={movie.backdrop_path}
        movieTitle={title}
        originalTitle={movie.original_title}
        originalLanguage={movie.original_language}
      />
    </main>
  );
}
