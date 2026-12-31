import { Link } from 'react-router-dom';
import { ArrowLeft, Film } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#101114] px-5 py-20">
      <div className="max-w-lg text-center">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-white/15 bg-[#16181D] text-[#D4D8DF]">
          <Film className="h-6 w-6" />
        </div>

        <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#C4C9D4]">
          404 — Frame Not Found
        </p>

        <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-[#F5F6F8] sm:text-5xl">
          This scene is missing.
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-[#8D94A1] sm:text-base">
          The page you are looking for does not exist or may have been moved from the FRAME
          archive.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-[#16181D] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#F5F6F8] transition-all duration-300 hover:border-white hover:bg-[#F5F6F8] hover:text-[#101114]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Discover</span>
          </Link>

          <Link
            to="/search"
            className="inline-flex items-center rounded-full border border-white/[0.12] bg-[#16181D] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#C4C9D4] transition-colors duration-200 hover:border-white/30 hover:text-[#F5F6F8]"
          >
            Search Archive
          </Link>
        </div>
      </div>
    </main>
  );
}
