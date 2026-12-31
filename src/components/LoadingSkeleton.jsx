function CardSkeleton({ className = '' }) {
  return (
    <div className={`animate-pulse space-y-3 ${className}`}>
      <div className="aspect-[2/3] w-full rounded-lg border border-white/[0.06] bg-[#18191E]" />
      <div className="space-y-2 px-0.5">
        <div className="h-4 w-4/5 rounded bg-[#202127]" />
        <div className="flex items-center justify-between">
          <div className="h-3 w-12 rounded bg-[#202127]" />
          <div className="h-3 w-10 rounded bg-[#202127]" />
        </div>
      </div>
    </div>
  );
}

export default function LoadingSkeleton({ variant = 'grid', count = 10 }) {
  if (variant === 'hero') {
    return (
      <section className="relative min-h-[76vh] w-full overflow-hidden border-b border-white/[0.08] bg-[#101114] sm:min-h-[84vh]">
        <div className="mx-auto flex min-h-[76vh] max-w-7xl flex-col justify-end px-5 pb-14 pt-28 sm:min-h-[84vh] sm:px-8 sm:pb-20 lg:px-12">
          <div className="max-w-2xl animate-pulse space-y-5">
            <div className="h-4 w-36 rounded bg-[#202127]" />
            <div className="h-12 w-3/4 rounded bg-[#202127] sm:h-16" />
            <div className="flex gap-3">
              <div className="h-4 w-16 rounded bg-[#202127]" />
              <div className="h-4 w-28 rounded bg-[#202127]" />
              <div className="h-4 w-14 rounded bg-[#202127]" />
            </div>
            <div className="space-y-2 pt-1">
              <div className="h-4 w-full rounded bg-[#18191E]" />
              <div className="h-4 w-5/6 rounded bg-[#18191E]" />
              <div className="h-4 w-2/3 rounded bg-[#18191E]" />
            </div>
            <div className="pt-2">
              <div className="h-11 w-40 rounded-full bg-[#202127]" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (variant === 'row') {
    return (
      <div className="flex gap-4 overflow-hidden sm:gap-5">
        {Array.from({ length: count }).map((_, index) => (
          <CardSkeleton
            key={index}
            className="w-[155px] shrink-0 sm:w-[185px] md:w-[205px]"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5 lg:gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <CardSkeleton key={index} />
      ))}
    </div>
  );
}
