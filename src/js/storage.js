const KEY = "readingCorner";

export function getBooks() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch (error) {
    return [];
  }
}

function saveBooks(books) {
  localStorage.setItem(KEY, JSON.stringify(books));
}

export function findBook(id, source = "openlibrary") {
  return getBooks().find((book) => book.id === id && book.source === source);
}

export function upsertBook(book) {
  const books = getBooks();
  const index = books.findIndex(
    (b) => b.id === book.id && b.source === book.source,
  );
  if (index >= 0) {
    books[index] = { ...books[index], ...book };
  } else {
    books.push(book);
  }
  saveBooks(books);
}

export function removeBook(id, source) {
  saveBooks(getBooks().filter((b) => !(b.id === id && b.source === source)));
}
