import MovieCard from './MovieCard';
import LoadingSkeleton from './LoadingSkeleton';
import ErrorMessage from './ErrorMessage';
import SectionHeading from './SectionHeading';
import InfiniteScrollTrigger from './InfiniteScrollTrigger';

export default function MovieGrid({
  id,
  eyebrow,
  title,
  subtitle,
  movies = [],
  loading,
  loadingMore = false,
  hasMore = false,
  error,
  loadMoreError = null,
  onLoadMore,
  onRetry,
}) {
  return (
    <section id={id} className="scroll-mt-24 py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />

        {loading && <LoadingSkeleton variant="grid" count={10} />}

        {!loading && error && (
          <ErrorMessage
            title="Could not load popular films"
            message={error}
            onRetry={onRetry}
          />
        )}

        {!loading && !error && movies.length === 0 && (
          <div className="rounded-xl border border-white/[0.08] bg-[#16181D] p-8 text-center text-sm text-[#8D94A1]">
            No popular films are available right now.
          </div>
        )}

        {!loading && !error && movies.length > 0 && (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5 lg:gap-6">
              {movies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} variant="grid" />
              ))}
            </div>

            {onLoadMore && (
              <InfiniteScrollTrigger
                hasMore={hasMore}
                loadingMore={loadingMore}
                error={loadMoreError}
                onLoadMore={onLoadMore}
                itemCount={movies.length}
              />
            )}
          </>
        )}
      </div>
    </section>
  );
}
