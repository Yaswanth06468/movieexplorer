const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_MAX_PAGE = 500;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_CACHE_ENTRIES = 80;
const responseCache = new Map();

function readCache(key) {
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    responseCache.delete(key);
    return null;
  }
  return entry.data;
}

function writeCache(key, data) {
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    responseCache.delete(oldestKey);
  }
  responseCache.set(key, { data, timestamp: Date.now() });
}

function getApiCredential() {
  return import.meta.env.VITE_TMDB_API_KEY?.trim() || '';
}

function isBearerToken(credential) {
  // TMDB v4 Read Access Tokens are JWTs (start with "eyJ" and are significantly longer than v3 keys)
  return credential.startsWith('eyJ') || credential.length > 40;
}

/**
 * Centralized TMDB fetch wrapper supporting both v3 API keys and v4 Bearer tokens.
 */
async function fetchFromTMDB(endpoint, { signal } = {}) {
  const credential = getApiCredential();

  if (!credential || credential === 'your_api_key_here') {
    throw new Error(
      'TMDB API key is missing. Add VITE_TMDB_API_KEY to your .env file to load live film data.'
    );
  }

  const cached = readCache(endpoint);
  if (cached) return cached;

  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
  const headers = {
    Accept: 'application/json',
  };

  if (isBearerToken(credential)) {
    headers.Authorization = `Bearer ${credential}`;
  } else {
    url.searchParams.set('api_key', credential);
  }

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers,
    signal,
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('TMDB authentication failed. Please verify your VITE_TMDB_API_KEY.');
    }
    if (response.status === 404) {
      throw new Error('The requested film could not be found.');
    }
    if (response.status === 429) {
      throw new Error('TMDB rate limit reached. Please wait a moment and try again.');
    }
    throw new Error(`Unable to fetch data from TMDB (status ${response.status}).`);
  }

  const data = await response.json();
  writeCache(endpoint, data);
  return data;
}

export async function getTrendingMovies({ signal } = {}) {
  return fetchFromTMDB('/trending/movie/week?language=en-US', { signal });
}

export async function getPopularMovies({ page = 1, signal } = {}) {
  return fetchFromTMDB(`/movie/popular?language=en-US&page=${page}`, { signal });
}

export async function getMovieGenres({ signal } = {}) {
  return fetchFromTMDB('/genre/movie/list?language=en-US', { signal });
}

export async function searchMovies(query, { page = 1, signal } = {}) {
  const trimmed = query?.trim();
  if (!trimmed) {
    return { results: [], total_results: 0 };
  }
  const params = new URLSearchParams({
    query: trimmed,
    include_adult: 'false',
    language: 'en-US',
    page: String(page),
  });
  return fetchFromTMDB(`/search/movie?${params.toString()}`, { signal });
}

export async function getMovieDetails(movieId, { signal } = {}) {
  if (!movieId) {
    throw new Error('Movie ID is required.');
  }
  return fetchFromTMDB(`/movie/${encodeURIComponent(movieId)}?language=en-US`, { signal });
}

export async function getMovieCredits(movieId, { signal } = {}) {
  if (!movieId) {
    throw new Error('Movie ID is required.');
  }
  return fetchFromTMDB(`/movie/${encodeURIComponent(movieId)}/credits?language=en-US`, {
    signal,
  });
}

export async function getMovieVideos(movieId, { signal } = {}) {
  if (!movieId) {
    throw new Error('Movie ID is required.');
  }
  return fetchFromTMDB(
    `/movie/${encodeURIComponent(movieId)}/videos?include_video_language=en,hi,te,null`,
    { signal }
  );
}

const INDUSTRY_DISCOVER_CONFIG = {
  hollywood: {
    with_original_language: 'en',
    with_origin_country: 'US',
    'vote_count.gte': '150',
    'vote_average.gte': '6.2',
  },
  bollywood: {
    with_original_language: 'hi',
    with_origin_country: 'IN',
    'vote_count.gte': '25',
    'vote_average.gte': '6.0',
  },
  tollywood: {
    with_original_language: 'te',
    with_origin_country: 'IN',
    'vote_count.gte': '15',
    'vote_average.gte': '6.0',
  },
};

const FEATURED_BOLLYWOOD_IDS = [1291608, 656908];

export async function getDiscoverMoviesByIndustry(
  industry,
  { page = 1, pagesToFetch = 2, sortBy = 'popularity.desc', signal } = {}
) {
  const config = INDUSTRY_DISCOVER_CONFIG[industry];
  if (!config) {
    return getPopularMovies({ signal });
  }

  const pageNumbers = Array.from({ length: pagesToFetch }, (_, idx) => page + idx).filter(
    (pageNum) => pageNum >= 1 && pageNum <= TMDB_MAX_PAGE
  );
  if (pageNumbers.length === 0) {
    return { page, results: [], total_pages: TMDB_MAX_PAGE, total_results: 0 };
  }

  const pagePromises = pageNumbers.map((pageNum) => {
    const params = new URLSearchParams({
      sort_by: sortBy,
      include_adult: 'false',
      language: 'en-US',
      page: String(pageNum),
      ...config,
    });
    return fetchFromTMDB(`/discover/movie?${params.toString()}`, { signal });
  });

  const featuredPromises =
    industry === 'bollywood' && page === 1
      ? FEATURED_BOLLYWOOD_IDS.map((movieId) =>
          getMovieDetails(movieId, { signal }).catch(() => null)
        )
      : [];

  const [responses, featuredMovies] = await Promise.all([
    Promise.all(pagePromises),
    Promise.all(featuredPromises),
  ]);

  const seenIds = new Set();
  const mergedResults = [];

  for (const movie of featuredMovies) {
    if (!movie || movie.id == null || seenIds.has(movie.id)) continue;
    seenIds.add(movie.id);
    mergedResults.push(movie);
  }

  for (const data of responses) {
    const items = Array.isArray(data?.results) ? data.results : [];
    for (const movie of items) {
      if (!movie || movie.id == null || seenIds.has(movie.id)) continue;
      seenIds.add(movie.id);
      mergedResults.push(movie);
    }
  }

  const lastResponse = responses[responses.length - 1];
  const rawTotalPages =
    typeof lastResponse?.total_pages === 'number' ? lastResponse.total_pages : page;
  const totalPages = Math.min(rawTotalPages, TMDB_MAX_PAGE);

  return {
    page,
    results: mergedResults,
    total_pages: totalPages,
    total_results: responses[0]?.total_results ?? mergedResults.length,
  };
}
