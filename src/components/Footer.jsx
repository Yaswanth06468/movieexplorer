import { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import BrandLogo from './BrandLogo';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const location = useLocation();
  const navigate = useNavigate();
  const scrollTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    };
  }, []);

  const handleSectionLink = (sectionId) => {
    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);

    if (location.pathname !== '/') {
      navigate('/');
      scrollTimerRef.current = setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-white/[0.08] bg-[#101114]">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          {/* Brand & Tagline */}
          <div className="max-w-sm space-y-3.5">
            <BrandLogo />
            <p className="font-serif text-lg italic text-[#D4D8DF]">
              Discover beyond the screen.
            </p>
            <p className="text-xs leading-relaxed text-[#8D94A1]">
              An editorial cinema discovery platform curated for thoughtful film exploration.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="grid grid-cols-2 gap-8 sm:gap-14">
            <div className="space-y-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#8D94A1]">
                Explore
              </p>
              <ul className="space-y-2.5 text-sm text-[#D4D8DF]">
                <li>
                  <button
                    type="button"
                    onClick={() => handleSectionLink('discover')}
                    className="cursor-pointer transition-colors duration-200 hover:text-[#F5F6F8]"
                  >
                    Discover
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSectionLink('trending')}
                    className="cursor-pointer transition-colors duration-200 hover:text-[#F5F6F8]"
                  >
                    Trending
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSectionLink('popular')}
                    className="cursor-pointer transition-colors duration-200 hover:text-[#F5F6F8]"
                  >
                    Popular
                  </button>
                </li>
                <li>
                  <Link
                    to="/search"
                    className="transition-colors duration-200 hover:text-[#F5F6F8]"
                  >
                    Search Archive
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#8D94A1]">
                Platform
              </p>
              <ul className="space-y-2.5 text-sm text-[#8D94A1]">
                <li>
                  <Link
                    to="/search"
                    className="text-[#D4D8DF] transition-colors duration-200 hover:text-[#F5F6F8]"
                  >
                    Smart Search
                  </Link>
                </li>
                <li>
                  <Link
                    to="/collection"
                    className="text-[#D4D8DF] transition-colors duration-200 hover:text-[#F5F6F8]"
                  >
                    My Collection
                  </Link>
                </li>
                <li>Film Dossiers</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar: TMDB Attribution & Copyright */}
        <div className="mt-12 flex flex-col gap-4 border-t border-white/[0.08] pt-7 text-xs text-[#8D94A1] sm:flex-row sm:items-center sm:justify-between">
          <p>
            This product uses the{' '}
            <a
              href="https://www.themoviedb.org/"
              target="_blank"
              rel="noreferrer"
              className="text-[#D4D8DF] underline decoration-white/25 underline-offset-4 transition-colors hover:text-[#F5F6F8] hover:decoration-white/50"
            >
              TMDB API
            </a>{' '}
            but is not endorsed or certified by TMDB.
          </p>
          <p>&copy; {currentYear} FRAME. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
