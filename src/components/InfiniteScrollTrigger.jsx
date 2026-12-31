import { useEffect, useRef } from 'react';
import { Loader2, RotateCcw } from 'lucide-react';

export default function InfiniteScrollTrigger({
  hasMore,
  loadingMore,
  error,
  onLoadMore,
  itemCount = 0,
}) {
  const sentinelRef = useRef(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || loadingMore || error) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore?.();
        }
      },
      { rootMargin: '320px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, error, onLoadMore]);

  if (itemCount === 0 && !loadingMore && !error) {
    return null;
  }

  return (
    <div ref={sentinelRef} className="mt-10 flex flex-col items-center justify-center py-4">
      {loadingMore && (
        <div className="inline-flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-[#16181D] px-5 py-2.5 text-xs font-medium tracking-wide text-[#D4D8DF]">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#C4C9D4]" />
          <span>Loading more films...</span>
        </div>
      )}

      {!loadingMore && error && (
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-xs text-[#8D94A1]">{error}</p>
          <button
            type="button"
            onClick={onLoadMore}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/[0.12] bg-[#18191E] px-4 py-2 text-xs font-medium tracking-wide text-[#F5F6F8] transition-colors hover:border-white/30 hover:bg-[#202127]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Load More</span>
          </button>
        </div>
      )}

      {!loadingMore && !error && !hasMore && itemCount > 0 && (
        <p className="text-xs uppercase tracking-[0.2em] text-[#8D94A1]">
          End of archive
        </p>
      )}
    </div>
  );
}
