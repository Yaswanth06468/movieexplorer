import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Film, Star } from 'lucide-react';
import { useCollection } from '../context/CollectionContext';
import { formatRating, getPosterUrl, getReleaseYear } from '../utils/movieHelpers';

export default function MovieCard({ movie, variant = 'grid' }) {
  const [imageError, setImageError] = useState(false);
  const { isInCollection, toggleCollection } = useCollection();

  const posterUrl = getPosterUrl(movie?.poster_path, 'w500');
  const title = movie?.title || movie?.original_title || 'Untitled Film';
  const year = getReleaseYear(movie?.release_date);
  const rating = formatRating(movie?.vote_average);
  const showFallback = !posterUrl || imageError;
  const saved = isInCollection(movie?.id);

  const widthClass =
    variant === 'row' ? 'w-[155px] shrink-0 sm:w-[185px] md:w-[205px]' : 'w-full';

  const handleCollectionClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleCollection(movie);
  };

  return (
    <article className={`group relative flex flex-col ${widthClass}`}>
      {/* Quick Collection Toggle */}
      <button
        type="button"
        onClick={handleCollectionClick}
        aria-label={saved ? `Remove ${title} from My Collection` : `Add ${title} to My Collection`}
        aria-pressed={saved}
        title={saved ? 'Added to Collection' : 'Add to Collection'}
        className={`absolute right-2.5 top-2.5 z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 ${
          saved
            ? 'border-white bg-[#F5F6F8] text-[#101114] shadow-md'
            : 'border-white/15 bg-[#101114]/75 text-[#D4D8DF] opacity-90 hover:border-white/40 hover:bg-[#18191E] hover:text-white sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100'
        }`}
      >
        <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
      </button>

      <Link
        to={`/movie/${movie.id}`}
        aria-label={`View details for ${title}`}
        className="flex flex-col rounded-lg focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40"
      >
        <div className="relative aspect-[2/3] w-full overflow-hidden rounded-lg border border-white/[0.08] bg-[#18191E] transition-colors duration-300 group-hover:border-white/25">
          {showFallback ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#18191E] p-4 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.08] bg-[#202127] text-[#8D94A1]">
                <Film className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <p className="line-clamp-2 font-serif text-sm text-[#F5F6F8]/85">{title}</p>
                <p className="text-[11px] uppercase tracking-widest text-[#8D94A1]">
                  Poster Unavailable
                </p>
              </div>
            </div>
          ) : (
            <img
              src={posterUrl}
              alt={`${title} poster`}
              loading="lazy"
              decoding="async"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          )}

          {/* Subtle bottom vignette on hover */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101114]/65 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </div>

        <div className="mt-3 flex flex-col gap-1 px-0.5">
          <h3 className="line-clamp-1 text-sm font-medium text-[#F5F6F8] transition-colors duration-200 group-hover:text-white sm:text-[15px]">
            {title}
          </h3>
          <div className="flex items-center justify-between text-xs text-[#8D94A1]">
            <span>{year}</span>
            <span className="inline-flex items-center gap-1 font-medium text-[#D4D8DF]">
              <Star className="h-3 w-3 fill-[#D4D8DF] text-[#D4D8DF]" />
              <span>{rating}</span>
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
