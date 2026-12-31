import { Link } from 'react-router-dom';
import frameLogo from '../assets/frame-logo.png';

export default function BrandLogo({ onClick, className = '' }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label="FRAME"
      className={`group inline-flex shrink-0 items-center rounded-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40 ${className}`}
    >
      <img
        src={frameLogo}
        alt="FRAME"
        width={569}
        height={160}
        className="h-8 w-auto max-w-[165px] translate-y-1 object-contain mix-blend-lighten select-none transition-opacity duration-200 group-hover:opacity-90 sm:h-9 sm:max-w-none sm:translate-y-1.5 md:h-10"
      />
    </Link>
  );
}
