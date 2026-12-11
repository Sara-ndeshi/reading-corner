const OPEN_LIBRARY = 'https://openlibrary.org';
const GOOGLE_BOOKS = 'https://www.googleapis.com/books/v1/volumes';
const googleKey = import.meta.env.VITE_GOOGLE_BOOKS_KEY;

export function normalizeDoc(doc) {
  return {
    id: doc.key,
    source: 'openlibrary',
    title: doc.title ?? 'Untitled',
    author:
      Array.isArray(doc.author_name) && doc.author_name.length > 0
        ? doc.author_name[0]
        : 'Unknown author',
    coverId: doc.cover_i ?? null,
    year: doc.first_publish_year ?? '',
    isbn: Array.isArray(doc.isbn) && doc.isbn.length > 0 ? doc.isbn[0] : '',
  };
}

export async function searchBooks(
  query,
  limit = 12,
  { signal, page = 1 } = {},
) {
  const trimmed = query?.trim();
  if (!trimmed) return [];

  const fields = 'key,title,author_name,cover_i,first_publish_year,isbn';
  const url = `${OPEN_LIBRARY}/search.json?q=${encodeURIComponent(trimmed)}&fields=${encodeURIComponent(fields)}&limit=${limit}&page=${page}`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Open Library request failed: ${response.status}`);
  }

  const data = await response.json();
  return (data.docs ?? []).map(normalizeDoc);
}

export function coverUrl(coverId, size = 'M') {
  if (!coverId) return null;
  return `https://covers.openlibrary.org/b/id/${encodeURIComponent(coverId)}-${size}.jpg`;
}

async function googleSearch(query, { signal } = {}) {
  const keyPart = googleKey ? `&key=${encodeURIComponent(googleKey)}` : '';
  const url = `${GOOGLE_BOOKS}?q=${encodeURIComponent(query)}&maxResults=5&maxAllowedMaturityRating=not-mature${keyPart}`;
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Google Books request failed: ${response.status}`);
  }
  const data = await response.json();
  return data.items ?? [];
}

async function lookupGoogleBook({ isbn, title, author } = {}, { signal } = {}) {
  const cleanIsbn = isbn?.replace(/[^0-9Xx]/g, '');
  if (cleanIsbn) {
    const isbnItems = await googleSearch(`isbn:${cleanIsbn}`, { signal });
    if (isbnItems.length > 0 && isbnItems[0].volumeInfo) {
      return isbnItems[0].volumeInfo;
    }
  }

  if (!title?.trim()) return null;

  const cleanTitle = title.trim();
  const query =
    author && author !== 'Unknown author'
      ? `intitle:${cleanTitle} inauthor:${author.trim()}`
      : `intitle:${cleanTitle}`;

  const titleItems = await googleSearch(query, { signal });
  const normalizedTitle = cleanTitle.toLowerCase();

  const match = titleItems.find((item) =>
    item.volumeInfo?.title?.toLowerCase().includes(normalizedTitle),
  );

  return match?.volumeInfo ?? null;
}

export async function getGoogleBookDetails(book, { signal } = {}) {
  const { isbn, title, author } = book ?? {};
  const cacheKey = `gb:${isbn || `${title ?? ''}|${author ?? ''}`}`;

  try {
    const raw =
      typeof sessionStorage !== 'undefined'
        ? sessionStorage.getItem(cacheKey)
        : null;
    if (raw) {
      const cached = JSON.parse(raw);
      if (cached && 'details' in cached) {
        return cached.details;
      }
    }
  } catch (error) {
    // Ignore damaged cache entries or storage access errors and re-fetch
  }

  const details = await lookupGoogleBook({ isbn, title, author }, { signal });

  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(cacheKey, JSON.stringify({ details }));
    }
  } catch (error) {
    // Ignore storage quota or private-mode write errors
  }

  return details;
}

const WIKIPEDIA = 'https://en.wikipedia.org/api/rest_v1/page/summary';

async function fetchWikipediaSummary(pageTitle, author, { signal } = {}) {
  const url = `${WIKIPEDIA}/${encodeURIComponent(pageTitle.replace(/ /g, '_'))}`;
  const response = await fetch(url, { signal });
  if (!response.ok) return null;

  const data = await response.json();
  if (data.type !== 'standard' || !data.extract) return null;

  // check the author's surname appears, so we don't show the wrong page
  const surname = author?.split(' ').pop()?.toLowerCase();
  const isRightBook =
    !surname ||
    surname === 'unknown' ||
    data.extract.toLowerCase().includes(surname);
  return isRightBook ? data : null;
}

export async function getWikipediaDetails(
  { title, author } = {},
  { signal } = {},
) {
  if (!title?.trim()) return null;
  const clean = title.trim();

  const page =
    (await fetchWikipediaSummary(`${clean} (novel)`, author, { signal })) ??
    (await fetchWikipediaSummary(`${clean} (book)`, author, { signal })) ??
    (await fetchWikipediaSummary(clean, author, { signal }));

  if (!page) return null;
  return {
    description: page.extract,
    previewLink: page.content_urls?.desktop?.page ?? '',
    source: 'Wikipedia',
  };
}

export async function getBookDetails(book, { signal } = {}) {
  let google = null;
  try {
    google = await getGoogleBookDetails(book, { signal });
  } catch (error) {
    // Google Books failed, so Wikipedia will be used instead
  }
  if (google?.description) return google;

  const wiki = await getWikipediaDetails(book, { signal });
  return wiki ? { ...google, ...wiki } : google;
}
