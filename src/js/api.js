const OPEN_LIBRARY = "https://openlibrary.org";

export function normalizeDoc(doc) {
  return {
    id: doc.key,
    source: "openlibrary",
    title: doc.title,
    author: doc.author_name ? doc.author_name[0] : "Unknown author",
    coverId: doc.cover_i ?? null,
    year: doc.first_publish_year ?? "",
    isbn: doc.isbn ? doc.isbn[0] : "",
  };
}

export async function searchBooks(query, limit = 12) {
  const fields = "key,title,author_name,cover_i,first_publish_year,isbn";
  const url = `${OPEN_LIBRARY}/search.json?q=${encodeURIComponent(query)}&fields=${fields}&limit=${limit}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Open Library request failed: ${response.status}`);
  }
  const data = await response.json();
  return data.docs.map(normalizeDoc);
}

export function coverUrl(coverId, size = "M") {
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}
