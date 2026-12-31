import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Film } from 'lucide-react';
import { INDUSTRY_OPTIONS } from '../utils/movieHelpers';

export default function IndustrySelector({
  selectedIndustry = 'all',
  onChange,
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const currentOption =
    INDUSTRY_OPTIONS.find((opt) => opt.id === selectedIndustry) || INDUSTRY_OPTIONS[0];

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelectIndustry = (industryId) => {
    setIsOpen(false);
    onChange(industryId);
  };

  return (
    <div
      className={`relative z-30 border-b border-white/[0.08] bg-[#121317]/95 backdrop-blur-sm ${className}`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-3.5 sm:px-8 lg:px-12">
        <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#8D94A1]">
          <Film className="h-3.5 w-3.5 shrink-0 text-[#C4C9D4]" />
          <span>Cinema Industry</span>
        </div>

        {/* Single Fixed-Width Combined Pill Selector */}
        <div ref={containerRef} className="relative">
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={isOpen}
            aria-label={`Select cinema industry, currently ${currentOption.label}`}
            className="inline-flex h-9 w-[164px] cursor-pointer items-center justify-between rounded-full border border-white/[0.14] bg-[#18191E] px-4 text-xs font-medium tracking-wide text-[#F5F6F8] shadow-sm transition-colors duration-200 hover:border-white/30 hover:bg-[#202127] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40"
          >
            <span className="truncate">{currentOption.label}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 text-[#C4C9D4] transition-transform duration-200 ${
                isOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Dropdown Menu */}
          {isOpen && (
            <div
              role="menu"
              aria-label="Movie industry options"
              className="absolute right-0 top-full z-40 mt-2 w-[164px] overflow-hidden rounded-xl border border-white/[0.12] bg-[#16181D] p-1.5 shadow-2xl"
            >
              {INDUSTRY_OPTIONS.map((option) => {
                const isSelected = selectedIndustry === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectIndustry(option.id)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium tracking-wide transition-colors duration-150 ${
                      isSelected
                        ? 'bg-[#F5F6F8] text-[#101114]'
                        : 'text-[#D4D8DF] hover:bg-white/[0.07] hover:text-[#F5F6F8]'
                    }`}
                  >
                    <span>{option.label}</span>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
