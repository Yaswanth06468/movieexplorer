import { getTrailerOverride } from '../config/trailerOverrides.js';

export const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

const FALLBACK_GENRE_MAP = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Science Fiction',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
};

/**
 * Build a full TMDB poster URL, or return null when unavailable.
 */
export function getPosterUrl(posterPath, size = 'w500') {
  if (!posterPath) return null;
  return `${TMDB_IMAGE_BASE_URL}/${size}${posterPath}`;
}

/**
 * Build a full TMDB backdrop URL, or return null when unavailable.
 */
export function getBackdropUrl(backdropPath, size = 'w1280') {
  if (!backdropPath) return null;
  return `${TMDB_IMAGE_BASE_URL}/${size}${backdropPath}`;
}

/**
 * Build a responsive TMDB backdrop srcSet so mobile/tablet download smaller assets.
 */
export function getBackdropSrcSet(backdropPath) {
  if (!backdropPath) return undefined;
  return `${TMDB_IMAGE_BASE_URL}/w780${backdropPath} 780w, ${TMDB_IMAGE_BASE_URL}/w1280${backdropPath} 1280w`;
}

/**
 * Extract the 4-digit release year from a TMDB date string.
 */
export function getReleaseYear(releaseDate) {
  if (!releaseDate || typeof releaseDate !== 'string') return '—';
  const year = releaseDate.slice(0, 4);
  return /^\d{4}$/.test(year) ? year : '—';
}

/**
 * Format a TMDB vote average to one decimal place.
 */
export function formatRating(voteAverage) {
  if (typeof voteAverage !== 'number' || Number.isNaN(voteAverage) || voteAverage <= 0) {
    return 'NR';
  }
  return voteAverage.toFixed(1);
}

/**
 * Map TMDB genre IDs to readable names.
 */
export function getGenreNames(genreIds = [], genresMap = FALLBACK_GENRE_MAP, limit = 3) {
  if (!Array.isArray(genreIds) || genreIds.length === 0) return [];
  return genreIds
    .map((id) => genresMap[id] || FALLBACK_GENRE_MAP[id])
    .filter(Boolean)
    .slice(0, limit);
}

/**
 * Truncate text cleanly at a word boundary.
 */
export function truncateText(text, maxLength = 210) {
  if (!text || typeof text !== 'string') return '';
  if (text.length <= maxLength) return text;
  const sliced = text.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 0 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

/**
 * Select the most suitable featured movie from a list of trending movies.
 */
export function selectFeaturedMovie(movies = []) {
  if (!Array.isArray(movies) || movies.length === 0) return null;

  const candidate = movies.find(
    (movie) =>
      Boolean(movie.backdrop_path) &&
      Boolean(movie.poster_path) &&
      Boolean(movie.overview && movie.overview.trim().length > 40)
  );

  return candidate || movies[0];
}

/**
 * Build a full TMDB profile image URL, or return null when unavailable.
 */
export function getProfileUrl(profilePath, size = 'w185') {
  if (!profilePath) return null;
  return `${TMDB_IMAGE_BASE_URL}/${size}${profilePath}`;
}

/**
 * Format runtime in minutes as "2h 14m".
 */
export function formatRuntime(minutes) {
  if (typeof minutes !== 'number' || minutes <= 0) return '—';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

/**
 * Format an ISO release date into a readable editorial date (e.g., "May 1, 2026").
 */
export function formatReleaseDate(releaseDate) {
  if (!releaseDate) return 'Release date TBA';
  const parsed = new Date(`${releaseDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return releaseDate;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Convert an ISO 639-1 language code to a readable display name.
 */
export function getLanguageName(code) {
  if (!code) return '—';
  try {
    const display = new Intl.DisplayNames(['en'], { type: 'language' });
    return display.of(code) || code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

const SUPPORTED_VIDEO_SITES = new Set(['YouTube', 'Vimeo']);

const EXCLUDED_VIDEO_TYPES = new Set([
  'Clip',
  'Featurette',
  'Behind the Scenes',
  'Bloopers',
  'Opening Credits',
]);

const NON_GENUINE_TRAILER_PATTERN =
  /\b(fan\s*made|fan-made|fan\s*edit|concept\s*trailer|parody|spoof|reaction|review|explained|breakdown|mashup|recut|honest\s*trailer|full\s*movie|deleted\s*scene|audio\s*song|lyrical|jukebox|making\s*of|behind\s*the\s*scenes)\b/i;

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'into',
  'part',
  'one',
  'two',
]);

function getTitleMatchScore(videoName, movieTitle, originalTitle) {
  const normVideo = (videoName || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  const titles = [movieTitle, originalTitle]
    .filter(Boolean)
    .map((t) =>
      t
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .trim()
    )
    .filter(Boolean);

  if (titles.length === 0) return 1;

  for (const title of titles) {
    if (normVideo.includes(title)) return 3;
    const words = title
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
    if (
      words.length > 0 &&
      words.some((w) => new RegExp(`\\b${escapeRegExp(w)}\\b`, 'i').test(normVideo))
    ) {
      return 2;
    }
  }

  if (
    /^(official\s+)?(theatrical\s+|final\s+|main\s+|international\s+)?(teaser\s+)?trailer\b/i.test(
      normVideo.trim()
    )
  ) {
    return 1;
  }

  return 0;
}

/**
 * Deduplicate and select the best genuine trailer (YouTube or Vimeo)
 * for the given movie, checking video type, official status, title association,
 * language match, and HD resolution.
 */
export function selectOfficialTrailer(
  videos = [],
  { movieId, movieTitle = '', originalTitle = '', originalLanguage = '' } = {}
) {
  const override = getTrailerOverride(movieId);
  if (override) return override;

  if (!Array.isArray(videos) || videos.length === 0) return null;

  const normalizedOrigLang = (originalLanguage || '').toLowerCase();
  const isTrackedIndustryLang =
    normalizedOrigLang === 'en' ||
    normalizedOrigLang === 'hi' ||
    normalizedOrigLang === 'te';

  const seenKeys = new Set();
  const candidates = [];

  for (const video of videos) {
    if (!video || !SUPPORTED_VIDEO_SITES.has(video.site) || !video.key) continue;
    if (EXCLUDED_VIDEO_TYPES.has(video.type)) continue;
    if (video.type !== 'Trailer' && video.type !== 'Teaser') continue;
    if (NON_GENUINE_TRAILER_PATTERN.test(video.name || '')) continue;

    // For Hollywood (en), Bollywood (hi), and Tollywood (te), exclude unrelated foreign-language dubs
    // while allowing native language or English-subtitled ('en') / untagged uploads
    const videoLang = (video.iso_639_1 || '').toLowerCase();
    if (
      isTrackedIndustryLang &&
      videoLang &&
      videoLang !== normalizedOrigLang &&
      videoLang !== 'en'
    ) {
      continue;
    }

    const dedupeId = `${video.site}:${video.key}`;
    if (seenKeys.has(dedupeId)) continue;
    seenKeys.add(dedupeId);

    const titleScore = getTitleMatchScore(video.name, movieTitle, originalTitle);
    candidates.push({ video, titleScore });
  }

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => {
    const va = a.video;
    const vb = b.video;

    // 1. Full-length Trailer before Teaser
    const typeDiff = (vb.type === 'Trailer' ? 1 : 0) - (va.type === 'Trailer' ? 1 : 0);
    if (typeDiff !== 0) return typeDiff;

    // 2. Language match (movie's original language first, then English)
    const getLangScore = (v) => {
      const lang = (v.iso_639_1 || '').toLowerCase();
      if (normalizedOrigLang && lang === normalizedOrigLang) return 3;
      if (lang === 'en') return 2;
      return 1;
    };
    const langDiff = getLangScore(vb) - getLangScore(va);
    if (langDiff !== 0) return langDiff;

    // 3. Official release before unofficial
    const officialDiff = (vb.official ? 1 : 0) - (va.official ? 1 : 0);
    if (officialDiff !== 0) return officialDiff;

    // 4. HD resolution preference (1080p+ > 720p > lower)
    const getHdTier = (v) => {
      const s = Number(v.size) || 0;
      if (s >= 1080) return 3;
      if (s >= 720) return 2;
      return 1;
    };
    const hdDiff = getHdTier(vb) - getHdTier(va);
    if (hdDiff !== 0) return hdDiff;

    // 5. Movie title association
    const titleDiff = b.titleScore - a.titleScore;
    if (titleDiff !== 0) return titleDiff;

    // 6. Higher exact resolution & YouTube preference
    const sizeDiff = (Number(vb.size) || 0) - (Number(va.size) || 0);
    if (sizeDiff !== 0) return sizeDiff;

    const siteDiff = (vb.site === 'YouTube' ? 1 : 0) - (va.site === 'YouTube' ? 1 : 0);
    if (siteDiff !== 0) return siteDiff;

    const dateA = va.published_at ? Date.parse(va.published_at) || 0 : 0;
    const dateB = vb.published_at ? Date.parse(vb.published_at) || 0 : 0;
    return dateB - dateA;
  });

  return candidates[0].video;
}

/**
 * Build the official embed URL for a supported TMDB video (YouTube or Vimeo).
 */
export function getTrailerEmbedUrl(video) {
  if (!video || !video.key) return null;
  const encodedKey = encodeURIComponent(video.key);
  if (video.site === 'YouTube') {
    return `https://www.youtube.com/embed/${encodedKey}?autoplay=1&rel=0`;
  }
  if (video.site === 'Vimeo') {
    return `https://player.vimeo.com/video/${encodedKey}?autoplay=1`;
  }
  return null;
}

export const INDUSTRY_OPTIONS = [
  { id: 'all', label: 'All Movies', shortLabel: 'All' },
  { id: 'hollywood', label: 'Hollywood', shortLabel: 'Hollywood' },
  { id: 'bollywood', label: 'Bollywood', shortLabel: 'Bollywood' },
  { id: 'tollywood', label: 'Tollywood', shortLabel: 'Tollywood' },
];

export const INDUSTRY_STORAGE_KEY = 'frame_selected_industry';

export function getSavedIndustry() {
  try {
    const saved = window.sessionStorage.getItem(INDUSTRY_STORAGE_KEY);
    if (saved && INDUSTRY_OPTIONS.some((opt) => opt.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
  return 'all';
}

export function saveSelectedIndustry(industry) {
  try {
    window.sessionStorage.setItem(INDUSTRY_STORAGE_KEY, industry);
  } catch {
    // Ignore storage errors
  }
}

const HOLLYWOOD_COUNTRIES = new Set(['US']);

/**
 * Classify a TMDB movie into hollywood, bollywood, tollywood, or other
 * using both original_language and production region metadata when available.
 */
export function classifyMovieIndustry(movie) {
  if (!movie) return 'other';
  const lang = (movie.original_language || '').toLowerCase();
  const countries = Array.isArray(movie.origin_country)
    ? movie.origin_country.map((c) => String(c).toUpperCase())
    : Array.isArray(movie.production_countries)
      ? movie.production_countries.map((c) => String(c.iso_3166_1 || '').toUpperCase())
      : [];

  if (lang === 'hi') {
    if (countries.length === 0 || countries.includes('IN')) {
      return 'bollywood';
    }
    return 'other';
  }

  if (lang === 'te') {
    if (countries.length === 0 || countries.includes('IN')) {
      return 'tollywood';
    }
    return 'other';
  }

  if (lang === 'en') {
    if (countries.length === 0 || countries.some((c) => HOLLYWOOD_COUNTRIES.has(c))) {
      return 'hollywood';
    }
    return 'other';
  }

  return 'other';
}

export function matchesIndustry(movie, industry = 'all') {
  if (!industry || industry === 'all') return true;
  return classifyMovieIndustry(movie) === industry;
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeSearchText(str) {
  return (str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[-–—:.'’"!?/&+]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function collapseLetters(str) {
  return str.replace(/\s+/g, '').replace(/(.)\1+/g, '$1');
}

/**
 * Check whether a TMDB movie record has an official release date on or before today.
 */
export function isOfficiallyReleased(movie) {
  if (!movie || typeof movie.release_date !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(movie.release_date)) return false;
  if (movie.status && movie.status !== 'Released') return false;
  const todayIso = new Date().toISOString().slice(0, 10);
  return movie.release_date <= todayIso;
}

/**
 * Return relevance tier (4 = exact title/original_title, 3 = starts-with / whole-word,
 * 2 = partial title/original_title or spacing/spelling variation, 0 = no title match).
 * Overview-only matches return 0 and are excluded.
 */
function getTitleMatchTier(movie, query) {
  const normQuery = normalizeSearchText(query);
  if (!normQuery) return 0;

  const collapsedQuery = normQuery.replace(/\s+/g, '');
  const phoneticQuery = collapseLetters(normQuery);

  const candidates = [movie?.title, movie?.original_title]
    .map(normalizeSearchText)
    .filter(Boolean);

  if (candidates.length === 0) return 0;

  let bestTier = 0;
  const wordBoundaryRegex = new RegExp(`\\b${escapeRegExp(normQuery)}\\b`, 'i');
  const queryTokens = normQuery.split(' ').filter(Boolean);

  for (const candidate of candidates) {
    if (candidate === normQuery) {
      return 4;
    }

    const collapsedCandidate = candidate.replace(/\s+/g, '');
    if (collapsedCandidate === collapsedQuery) {
      return 4;
    }

    if (candidate.startsWith(normQuery) || wordBoundaryRegex.test(candidate)) {
      bestTier = Math.max(bestTier, 3);
      continue;
    }

    if (
      candidate.includes(normQuery) ||
      collapsedCandidate.includes(collapsedQuery) ||
      (phoneticQuery.length >= 3 && collapseLetters(candidate).includes(phoneticQuery))
    ) {
      bestTier = Math.max(bestTier, 2);
      continue;
    }

    if (queryTokens.length > 1 && queryTokens.every((token) => candidate.includes(token))) {
      bestTier = Math.max(bestTier, 2);
    }
  }

  return bestTier;
}

/**
 * Deduplicate, verify official release, title-match, quality-filter
 * (adapted for Hollywood & Indian regional cinema), filter by industry,
 * smart-sort, and cap search results.
 */
export function curateSearchResults(
  movies = [],
  query = '',
  { industry = 'all', limit = 12 } = {}
) {
  if (!Array.isArray(movies) || movies.length === 0) return [];

  const seenIds = new Set();
  const qualified = [];

  for (const movie of movies) {
    if (!movie || movie.id == null || seenIds.has(movie.id)) continue;
    seenIds.add(movie.id);

    if (!isOfficiallyReleased(movie)) continue;
    if (!matchesIndustry(movie, industry)) continue;

    // Require genuine match in title or original_title (not overview-only)
    const relevanceTier = getTitleMatchTier(movie, query);
    if (relevanceTier === 0) continue;

    const rating =
      typeof movie.vote_average === 'number' && !Number.isNaN(movie.vote_average)
        ? movie.vote_average
        : 0;
    const votes =
      typeof movie.vote_count === 'number' && !Number.isNaN(movie.vote_count)
        ? movie.vote_count
        : 0;

    const detectedIndustry = classifyMovieIndustry(movie);
    const isIndianRegional =
      detectedIndustry === 'bollywood' || detectedIndustry === 'tollywood';
    const minRating = isIndianRegional ? 6.0 : 6.5;
    const minVotes = isIndianRegional ? 25 : 100;

    if (rating < minRating || votes < minVotes) continue;

    const popularity =
      typeof movie.popularity === 'number' && !Number.isNaN(movie.popularity)
        ? movie.popularity
        : 0;

    const priorVotes = isIndianRegional ? 120 : 500;
    const weightedRating =
      (votes / (votes + priorVotes)) * rating +
      (priorVotes / (votes + priorVotes)) * minRating;
    const compositeScore =
      weightedRating * 2 +
      Math.log10(popularity + 1) * 1.5 +
      Math.log10(votes + 1) * 0.75;

    qualified.push({ movie, relevanceTier, compositeScore });
  }

  qualified.sort((a, b) => {
    if (b.relevanceTier !== a.relevanceTier) {
      return b.relevanceTier - a.relevanceTier;
    }
    return b.compositeScore - a.compositeScore;
  });

  return qualified.slice(0, limit).map((item) => item.movie);
}
