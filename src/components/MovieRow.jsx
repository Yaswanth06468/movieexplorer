import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MovieCard from './MovieCard';
import LoadingSkeleton from './LoadingSkeleton';
import ErrorMessage from './ErrorMessage';
import SectionHeading from './SectionHeading';

export default function MovieRow({
  id,
  eyebrow,
  title,
  subtitle,
  movies = [],
  loading,
  error,
  onRetry,
}) {
  const scrollRef = useRef(null);

  const handleScroll = (direction) => {
    if (!scrollRef.current) return;
    const distance = Math.max(scrollRef.current.clientWidth * 0.75, 320);
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  const scrollControls =
    !loading && !error && movies.length > 0 ? (
      <div className="hidden items-center gap-2 sm:flex">
        <button
          type="button"
          onClick={() => handleScroll('left')}
          aria-label="Scroll trending films left"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/[0.1] bg-[#16181D] text-[#8D94A1] transition-colors duration-200 hover:border-white/30 hover:text-[#F5F6F8]"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => handleScroll('right')}
          aria-label="Scroll trending films right"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/[0.1] bg-[#16181D] text-[#8D94A1] transition-colors duration-200 hover:border-white/30 hover:text-[#F5F6F8]"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    ) : null;

  return (
    <section id={id} className="scroll-mt-24 py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          subtitle={subtitle}
          action={scrollControls}
        />

        {loading && <LoadingSkeleton variant="row" count={7} />}

        {!loading && error && (
          <ErrorMessage
            title="Could not load trending films"
            message={error}
            onRetry={onRetry}
          />
        )}

        {!loading && !error && movies.length === 0 && (
          <div className="rounded-xl border border-white/[0.08] bg-[#16181D] p-8 text-center text-sm text-[#8D94A1]">
            No trending films are available right now.
          </div>
        )}

        {!loading && !error && movies.length > 0 && (
          <div
            ref={scrollRef}
            className="scrollbar-thin-editorial flex gap-4 overflow-x-auto pb-4 sm:gap-5"
          >
            {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} variant="row" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
