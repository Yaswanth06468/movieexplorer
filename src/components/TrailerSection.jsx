import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Film, Play, X } from 'lucide-react';
import SectionHeading from './SectionHeading';
import {
  getBackdropUrl,
  getTrailerEmbedUrl,
  selectOfficialTrailer,
} from '../utils/movieHelpers';

export default function TrailerSection({
  movieId,
  videos = [],
  backdropPath,
  movieTitle,
  originalTitle,
  originalLanguage,
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const trailer = selectOfficialTrailer(videos, {
    movieId,
    movieTitle,
    originalTitle,
    originalLanguage,
  });
  const embedUrl = getTrailerEmbedUrl(trailer);
  const previewBackdrop = getBackdropUrl(backdropPath, 'w1280');
  const title = movieTitle || 'Featured Film';

  useEffect(() => {
    setIsModalOpen(false);
  }, [trailer?.key]);

  useEffect(() => {
    if (!isModalOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsModalOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isModalOpen]);

  return (
    <section className="border-t border-white/[0.08] bg-[#18191E]/40 py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <SectionHeading eyebrow="Moving Image" title="Official Trailer" />

        {!trailer || !embedUrl ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#16181D] px-6 py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-white/[0.08] bg-[#202127] text-[#8D94A1]">
              <Film className="h-5 w-5" />
            </div>
            <h3 className="font-serif text-xl text-[#F5F6F8]">
              Trailer currently unavailable
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-[#8D94A1]">
              No official trailer is currently available for {title}.
            </p>
          </div>
        ) : (
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/[0.1] bg-[#101114] shadow-2xl">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              aria-label={`Play ${title} official trailer`}
              className="group relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40"
            >
              {previewBackdrop ? (
                <img
                  src={previewBackdrop}
                  alt={`${title} trailer preview`}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              ) : (
                <div className="absolute inset-0 bg-[#18191E]" />
              )}

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101114]/90 via-[#101114]/45 to-[#101114]/30" />

              <div className="relative z-10 flex flex-col items-center gap-4 px-6 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#D4D8DF]/65 bg-[#101114]/80 text-[#F5F6F8] transition-all duration-300 group-hover:scale-110 group-hover:border-white group-hover:bg-[#F5F6F8] group-hover:text-[#101114] sm:h-20 sm:w-20">
                  <Play className="ml-1 h-6 w-6 fill-current sm:h-7 sm:w-7" />
                </span>
                <div className="space-y-1">
                  <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C4C9D4]">
                    Official Trailer
                  </p>
                  <p className="font-serif text-xl text-[#F5F6F8] sm:text-2xl">{title}</p>
                </div>
              </div>
            </button>
          </div>
        )}
      </div>

      {/* Centered Cinematic Trailer Modal (portaled to body for clean event & stacking isolation) */}
      {isModalOpen &&
        embedUrl &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${title} Official Trailer`}
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/88 p-3 backdrop-blur-sm sm:p-6 lg:p-10"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsModalOpen(false);
              }}
              aria-label="Close trailer modal"
              className="fixed right-4 top-4 z-[110] flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#16181D]/90 text-[#F5F6F8] transition-colors duration-200 hover:border-white/40 hover:bg-[#202127] sm:right-6 sm:top-6"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Large 16:9 Player Container — clicking inside does NOT close */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative aspect-video w-full max-h-[85vh] max-w-[min(1150px,calc(85vh*16/9))] overflow-hidden rounded-xl border border-white/[0.12] bg-[#101114] shadow-2xl"
            >
              <iframe
                src={embedUrl}
                title={`${title} — Official Trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
