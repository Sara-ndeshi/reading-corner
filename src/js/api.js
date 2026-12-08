const OPEN_LIBRARY = "https://openlibrary.org";

export async function searchBooks(query, limit = 12) {
  const fields = "key,title,author_name,cover_i,first_publish_year,isbn";
  const url = `${OPEN_LIBRARY}/search.json?q=${encodeURIComponent(query)}&fields=${fields}&limit=${limit}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Open Library request failed: ${response.status}`);
  }
  const data = await response.json();
  return data.docs;
}

export function coverUrl(coverId, size = "M") {
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}
