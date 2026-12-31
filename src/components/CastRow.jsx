import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, User } from 'lucide-react';
import SectionHeading from './SectionHeading';
import { getProfileUrl } from '../utils/movieHelpers';

function CastCard({ person }) {
  const [imgError, setImgError] = useState(false);
  const profileUrl = getProfileUrl(person.profile_path, 'w185');
  const showFallback = !profileUrl || imgError;

  return (
    <article className="group flex w-[142px] shrink-0 flex-col sm:w-[162px]">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#16181D] shadow-md transition-all duration-300 group-hover:border-white/25 group-hover:shadow-xl">
        {showFallback ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 bg-[#16181D] p-3 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/[0.08] bg-[#202127] text-[#8D94A1]">
              <User className="h-5 w-5" />
            </div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#8D94A1]">
              No Photo
            </span>
          </div>
        ) : (
          <img
            src={profileUrl}
            alt={person.name}
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        )}
      </div>

      <div className="mt-3 space-y-0.5 px-0.5">
        <h3 className="line-clamp-1 text-sm font-medium text-[#F5F6F8] transition-colors duration-200 group-hover:text-white">
          {person.name}
        </h3>
        {person.character && (
          <p className="line-clamp-1 text-xs text-[#8D94A1]">{person.character}</p>
        )}
      </div>
    </article>
  );
}

export default function CastRow({ cast = [], crew = [] }) {
  const scrollRef = useRef(null);

  const directors = crew.filter((member) => member.job === 'Director');
  const writers = crew
    .filter((member) => ['Screenplay', 'Writer', 'Story'].includes(member.job))
    .slice(0, 3);
  const cinematographers = crew
    .filter((member) => member.job === 'Director of Photography')
    .slice(0, 2);

  const topCast = cast.slice(0, 20);

  if (topCast.length === 0 && directors.length === 0 && writers.length === 0) {
    return null;
  }

  const handleScroll = (direction) => {
    if (!scrollRef.current) return;
    const distance = Math.max(scrollRef.current.clientWidth * 0.7, 300);
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  const scrollControls =
    topCast.length > 0 ? (
      <div className="hidden items-center gap-2 sm:flex">
        <button
          type="button"
          onClick={() => handleScroll('left')}
          aria-label="Scroll cast left"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/[0.1] bg-[#16181D] text-[#8D94A1] transition-colors duration-200 hover:border-white/30 hover:text-[#F5F6F8]"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => handleScroll('right')}
          aria-label="Scroll cast right"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/[0.1] bg-[#16181D] text-[#8D94A1] transition-colors duration-200 hover:border-white/30 hover:text-[#F5F6F8]"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    ) : null;

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <SectionHeading
          eyebrow="Ensemble & Craft"
          title="Cast & Crew"
          subtitle="The performers and filmmakers behind the screen."
          action={scrollControls}
        />

        {/* Key Crew Credits */}
        {(directors.length > 0 || writers.length > 0 || cinematographers.length > 0) && (
          <div className="mb-10 grid grid-cols-1 gap-4 rounded-2xl border border-white/[0.08] bg-[#16181D] p-5 sm:grid-cols-3 sm:gap-6 sm:p-6">
            {directors.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C4C9D4]">
                  {directors.length > 1 ? 'Directors' : 'Director'}
                </p>
                <p className="text-sm font-medium text-[#F5F6F8]">
                  {directors.map((d) => d.name).join(', ')}
                </p>
              </div>
            )}

            {writers.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#8D94A1]">
                  Writing
                </p>
                <p className="text-sm text-[#D4D8DF]">
                  {[...new Set(writers.map((w) => w.name))].join(', ')}
                </p>
              </div>
            )}

            {cinematographers.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#8D94A1]">
                  Cinematography
                </p>
                <p className="text-sm text-[#D4D8DF]">
                  {cinematographers.map((c) => c.name).join(', ')}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Horizontally Scrollable Cast */}
        {topCast.length > 0 ? (
          <div
            ref={scrollRef}
            className="scrollbar-thin-editorial flex gap-4 overflow-x-auto pb-4 sm:gap-5"
          >
            {topCast.map((person) => (
              <CastCard key={person.credit_id || person.id} person={person} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-white/[0.08] bg-[#16181D] p-6 text-sm text-[#8D94A1]">
            Cast information is not available for this film.
          </div>
        )}
      </div>
    </section>
  );
}
