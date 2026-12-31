import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const COLLECTION_STORAGE_KEY = 'frame_my_collection';

const CollectionContext = createContext(null);

function normalizeSavedMovie(movie) {
  if (!movie || movie.id == null) return null;
  return {
    id: movie.id,
    title: movie.title || movie.original_title || 'Untitled Film',
    original_title: movie.original_title || movie.title || '',
    poster_path: movie.poster_path || null,
    release_date: movie.release_date || '',
    vote_average: typeof movie.vote_average === 'number' ? movie.vote_average : 0,
    original_language: movie.original_language || '',
    origin_country: Array.isArray(movie.origin_country) ? movie.origin_country : [],
    addedAt: movie.addedAt || new Date().toISOString(),
  };
}

function readStoredCollection() {
  try {
    const raw = window.localStorage.getItem(COLLECTION_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const seen = new Set();
    const valid = [];
    for (const item of parsed) {
      const normalized = normalizeSavedMovie(item);
      if (!normalized || seen.has(normalized.id)) continue;
      seen.add(normalized.id);
      valid.push(normalized);
    }
    return valid;
  } catch {
    return [];
  }
}

export function CollectionProvider({ children }) {
  const [collection, setCollection] = useState(() => readStoredCollection());

  useEffect(() => {
    try {
      window.localStorage.setItem(
        COLLECTION_STORAGE_KEY,
        JSON.stringify(collection)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [collection]);

  useEffect(() => {
    function handleStorage(event) {
      if (event.key === COLLECTION_STORAGE_KEY) {
        setCollection(readStoredCollection());
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const isInCollection = useCallback(
    (movieId) => {
      if (movieId == null) return false;
      const numericId = Number(movieId);
      return collection.some((item) => Number(item.id) === numericId);
    },
    [collection]
  );

  const addToCollection = useCallback((movie) => {
    const normalized = normalizeSavedMovie(movie);
    if (!normalized) return;

    setCollection((prev) => {
      if (prev.some((item) => Number(item.id) === Number(normalized.id))) {
        return prev;
      }
      return [normalized, ...prev];
    });
  }, []);

  const removeFromCollection = useCallback((movieId) => {
    if (movieId == null) return;
    const numericId = Number(movieId);
    setCollection((prev) => prev.filter((item) => Number(item.id) !== numericId));
  }, []);

  const toggleCollection = useCallback((movie) => {
    const normalized = normalizeSavedMovie(movie);
    if (!normalized) return;

    setCollection((prev) => {
      const exists = prev.some((item) => Number(item.id) === Number(normalized.id));
      if (exists) {
        return prev.filter((item) => Number(item.id) !== Number(normalized.id));
      }
      return [normalized, ...prev];
    });
  }, []);

  return (
    <CollectionContext.Provider
      value={{
        collection,
        isInCollection,
        addToCollection,
        removeFromCollection,
        toggleCollection,
      }}
    >
      {children}
    </CollectionContext.Provider>
  );
}

export function useCollection() {
  const ctx = useContext(CollectionContext);
  if (!ctx) {
    throw new Error('useCollection must be used within a CollectionProvider');
  }
  return ctx;
}
