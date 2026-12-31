import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Bookmark, Menu, Search, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useDebounce } from '../hooks/useDebounce';
import { getSavedIndustry } from '../utils/movieHelpers';

const NAV_ITEMS = [
  { id: 'discover', label: 'Discover' },
  { id: 'trending', label: 'Trending' },
  { id: 'popular', label: 'Popular' },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [activeSection, setActiveSection] = useState('discover');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const urlQuery = location.pathname === '/search' ? searchParams.get('q') || '' : '';
  const [searchQuery, setSearchQuery] = useState(urlQuery);
  const hasTypedRef = useRef(false);
  const scrollTimerRef = useRef(null);
  const debouncedQuery = useDebounce(searchQuery, 500);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    };
  }, []);

  // Keep navbar input synced when URL query changes (e.g., browser back/forward or Search page input)
  useEffect(() => {
    if (location.pathname === '/search') {
      setSearchQuery(urlQuery);
    }
  }, [location.pathname, urlQuery]);

  const buildSearchUrl = (queryText) => {
    const params = new URLSearchParams();
    const trimmed = queryText.trim();
    if (trimmed) params.set('q', trimmed);
    const currentIndustry =
      location.pathname === '/search'
        ? searchParams.get('industry') || getSavedIndustry()
        : getSavedIndustry();
    if (currentIndustry && currentIndustry !== 'all') {
      params.set('industry', currentIndustry);
    }
    const qs = params.toString();
    return qs ? `/search?${qs}` : '/search';
  };

  // Navigate to /search?q=... when debounced search input changes from user typing
  useEffect(() => {
    if (!hasTypedRef.current) return;
    const trimmed = debouncedQuery.trim();
    if (trimmed) {
      navigate(buildSearchUrl(trimmed));
    } else if (location.pathname === '/search') {
      navigate(buildSearchUrl(''));
    }
    hasTypedRef.current = false;
  }, [debouncedQuery, location.pathname, navigate]);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 24);
      if (location.pathname !== '/') return;

      const sections = ['discover', 'trending', 'popular'];
      let current = 'discover';

      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 160) {
            current = id;
          }
        }
      }
      setActiveSection(current);
    }

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  const handleNavClick = (id) => {
    setActiveSection(id);
    setMobileOpen(false);
    setMobileSearchOpen(false);

    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);

    if (location.pathname !== '/') {
      navigate('/');
      scrollTimerRef.current = setTimeout(() => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
      return;
    }

    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSearchChange = (e) => {
    hasTypedRef.current = true;
    setSearchQuery(e.target.value);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    hasTypedRef.current = false;
    navigate(buildSearchUrl(searchQuery));
    setMobileSearchOpen(false);
    setMobileOpen(false);
  };

  const handleClearSearch = () => {
    hasTypedRef.current = false;
    setSearchQuery('');
    if (location.pathname === '/search') {
      navigate(buildSearchUrl(''));
    }
  };

  const isHome = location.pathname === '/';

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b transition-colors duration-300 ${
        scrolled
          ? 'border-white/[0.08] bg-[#101114]/92 backdrop-blur-md'
          : 'border-white/[0.05] bg-[#101114]/80 backdrop-blur-sm'
      }`}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:h-20 sm:px-8 lg:px-12"
      >
        {/* Brand Logo */}
        <BrandLogo onClick={() => handleNavClick('discover')} />

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = isHome && activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative cursor-pointer py-1 text-sm tracking-wide transition-colors duration-200 focus-visible:outline-none focus-visible:text-[#F5F6F8] ${
                  isActive
                    ? 'font-medium text-[#F5F6F8]'
                    : 'text-[#8D94A1] hover:text-[#F5F6F8]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute bottom-0 left-0 h-[1.5px] bg-[#F5F6F8] transition-all duration-300 ${
                    isActive ? 'w-full opacity-100' : 'w-0 opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Desktop Search & Collection */}
        <div className="hidden items-center gap-4 md:flex">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-[#8D94A1]" />
            <input
              type="search"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search films..."
              aria-label="Search films"
              className="h-9 w-52 rounded-full border border-white/[0.1] bg-[#16181D] pl-9 pr-8 text-xs text-[#F5F6F8] placeholder-[#8D94A1] transition-all duration-300 focus:w-64 focus:border-white/35 focus:bg-[#202127] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="absolute right-2.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[#8D94A1] transition-colors hover:text-[#F5F6F8]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </form>

          <Link
            to="/collection"
            onClick={() => setMobileOpen(false)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium tracking-wide transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40 ${
              location.pathname === '/collection'
                ? 'border-white bg-[#F5F6F8] text-[#101114]'
                : 'border-white/[0.1] bg-[#16181D] text-[#D4D8DF] hover:border-white/30 hover:text-[#F5F6F8]'
            }`}
          >
            <Bookmark
              className={`h-3.5 w-3.5 ${
                location.pathname === '/collection' ? 'fill-current' : 'text-[#C4C9D4]'
              }`}
            />
            <span>My Collection</span>
          </Link>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2.5 md:hidden">
          <button
            type="button"
            aria-label={mobileSearchOpen ? 'Close search bar' : 'Open search bar'}
            aria-expanded={mobileSearchOpen}
            onClick={() => {
              setMobileSearchOpen((prev) => !prev);
              setMobileOpen(false);
            }}
            className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40 ${
              mobileSearchOpen
                ? 'border-white/40 bg-[#202127] text-[#F5F6F8]'
                : 'border-white/[0.1] bg-[#16181D] text-[#C4C9D4] hover:border-white/25 hover:text-[#F5F6F8]'
            }`}
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => {
              setMobileOpen((prev) => !prev);
              setMobileSearchOpen(false);
            }}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/[0.1] bg-[#16181D] text-[#F5F6F8] transition-colors hover:border-white/30 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Search Bar */}
      {mobileSearchOpen && (
        <div className="border-t border-white/[0.08] bg-[#101114] px-5 py-3.5 md:hidden">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#8D94A1]" />
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search films by title..."
              aria-label="Search films"
              className="h-11 w-full rounded-full border border-white/[0.12] bg-[#16181D] pl-10 pr-10 text-sm text-[#F5F6F8] placeholder-[#8D94A1] focus:border-white/35 focus:bg-[#202127] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="absolute right-3 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#8D94A1] hover:text-[#F5F6F8]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-[#101114] px-5 py-5 md:hidden">
          <div className="flex flex-col gap-2.5">
            {NAV_ITEMS.map((item) => {
              const isActive = isHome && activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex cursor-pointer items-center justify-between rounded-lg px-3.5 py-3 text-left text-sm transition-colors ${
                    isActive
                      ? 'bg-[#18191E] font-medium text-[#F5F6F8]'
                      : 'text-[#8D94A1] hover:bg-[#16181D] hover:text-[#F5F6F8]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="h-1.5 w-1.5 rounded-full bg-[#F5F6F8]" />}
                </button>
              );
            })}

            <div className="mt-2 border-t border-white/[0.08] pt-3">
              <Link
                to="/collection"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between rounded-lg border px-3.5 py-3 text-sm transition-colors ${
                  location.pathname === '/collection'
                    ? 'border-white bg-[#F5F6F8] font-medium text-[#101114]'
                    : 'border-white/[0.1] bg-[#16181D] text-[#D4D8DF] hover:border-white/25 hover:text-[#F5F6F8]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Bookmark className="h-4 w-4" />
                  My Collection
                </span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
