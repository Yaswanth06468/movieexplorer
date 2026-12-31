import { Link } from 'react-router-dom';
import { ArrowLeft, Bookmark, Search } from 'lucide-react';
import MovieCard from '../components/MovieCard';
import { useCollection } from '../context/CollectionContext';

export default function Collection() {
  const { collection } = useCollection();

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-[#101114] py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Back Link */}
        <div className="mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#8D94A1] transition-colors duration-200 hover:text-[#F5F6F8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Discover</span>
          </Link>
        </div>

        {/* Header */}
        <div className="mb-10 flex flex-col gap-4 border-b border-white/[0.08] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C4C9D4]">
              Personal Archive
            </p>
            <h1 className="font-serif text-3xl font-medium tracking-tight text-[#F5F6F8] sm:text-4xl md:text-5xl">
              My Collection
            </h1>
            <p className="max-w-xl text-sm text-[#8D94A1] sm:text-[15px]">
              Films saved from Hollywood, Bollywood, and Tollywood for your personal watchlist.
            </p>
          </div>

          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#C4C9D4]">
            {collection.length} {collection.length === 1 ? 'Film Saved' : 'Films Saved'}
          </p>
        </div>

        {/* Empty State or Saved Grid */}
        {collection.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#16181D]/80 px-6 py-20 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#202127] text-[#D4D8DF]">
              <Bookmark className="h-5 w-5" />
            </div>
            <h2 className="font-serif text-2xl text-[#F5F6F8]">
              Your collection is empty
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#8D94A1]">
              Save films from any movie card or detail page to build your personal cinema
              archive.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/"
                className="inline-flex items-center rounded-full border border-white bg-[#F5F6F8] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#101114] transition-colors hover:bg-[#D4D8DF]"
              >
                Explore Films
              </Link>
              <Link
                to="/search"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#18191E] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#D4D8DF] transition-colors hover:border-white/35 hover:text-[#F5F6F8]"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Search Archive</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5 lg:gap-6">
            {collection.map((movie) => (
              <MovieCard key={movie.id} movie={movie} variant="grid" />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
