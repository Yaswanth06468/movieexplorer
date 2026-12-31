/**
 * Centralized, verified trailer overrides keyed by exact TMDB movie ID.
 * Keying by TMDB ID guarantees overrides apply only to the specific film
 * and never affect other adaptations or similarly named titles.
 */
export const TRAILER_OVERRIDES = {
  // Ramayana: Rise of a Legend (2026, directed by Nitesh Tiwari)
  656908: {
    id: 'override-656908-hi',
    site: 'YouTube',
    key: 'T0Uduwg2Ww2',
    type: 'Trailer',
    official: true,
    iso_639_1: 'hi',
    size: 1080,
    name: 'Ramayana — Official Hindi Trailer',
  },
  // Bajrangi Bhaijaan (2015, Salman Khan Films)
  348892: {
    id: 'override-348892-hi',
    site: 'YouTube',
    key: '4nwAra0mz_Q',
    type: 'Trailer',
    official: true,
    iso_639_1: 'hi',
    size: 1080,
    name: 'Bajrangi Bhaijaan — Official Trailer',
  },
  // Lagaan: Once Upon a Time in India (2001, Aamir Khan Productions)
  19666: {
    id: 'override-19666-hi',
    site: 'YouTube',
    key: 'hTt5FbgziPw',
    type: 'Trailer',
    official: true,
    iso_639_1: 'hi',
    size: 1080,
    name: 'Lagaan — Official Trailer',
  },
  // Pushpa 2 - The Rule (2024, Mythri Movie Makers)
  857598: {
    id: 'override-857598-te',
    site: 'YouTube',
    key: 'g3JUbgOHgdw',
    type: 'Trailer',
    official: true,
    iso_639_1: 'te',
    size: 1080,
    name: 'Pushpa 2: The Rule — Official Telugu Trailer',
  },
  // Sita Ramam (2022, Vyjayanthi Network)
  894803: {
    id: 'override-894803-te',
    site: 'YouTube',
    key: 'Ljk6tGZ1l3A',
    type: 'Trailer',
    official: true,
    iso_639_1: 'te',
    size: 1080,
    name: 'Sita Ramam — Official Telugu Trailer',
  },
  // Jersey (2019, Haarika & Hassine Creations)
  592898: {
    id: 'override-592898-te',
    site: 'YouTube',
    key: 'AjAe_Q1WZ_8',
    type: 'Trailer',
    official: true,
    iso_639_1: 'te',
    size: 1080,
    name: 'Jersey — Theatrical Trailer',
  },
  // Ala Vaikunthapurramuloo (2020, Haarika & Hassine Creations)
  628241: {
    id: 'override-628241-te',
    site: 'YouTube',
    key: 'SkENAjfVoNI',
    type: 'Trailer',
    official: true,
    iso_639_1: 'te',
    size: 1080,
    name: 'Ala Vaikunthapurramuloo — Theatrical Trailer',
  },
  // The Ghazi Attack (2017, PVP Cinema)
  442405: {
    id: 'override-442405-te',
    site: 'YouTube',
    key: 'Wlc1CwK0-Bg',
    type: 'Trailer',
    official: true,
    iso_639_1: 'te',
    size: 1080,
    name: 'Ghazi — Official Telugu Trailer',
  },
  // V (2020, Prime Video India)
  683342: {
    id: 'override-683342-te',
    site: 'YouTube',
    key: 'eBcYKDUT8fs',
    type: 'Trailer',
    official: true,
    iso_639_1: 'te',
    size: 1080,
    name: 'V — Official Trailer',
  },
};

export function getTrailerOverride(movieId) {
  const numericId = Number(movieId);
  if (!Number.isFinite(numericId)) return null;
  return TRAILER_OVERRIDES[numericId] || null;
}
