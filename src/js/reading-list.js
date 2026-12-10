import { findBook, upsertBook, removeBook } from './storage.js';

export const STATUSES = {
  want: 'Want to Read',
  reading: 'Currently Reading',
  completed: 'Completed',
};

export function toggleFavourite(book) {
  const existing = findBook(book.id, book.source);
  const favourite = !existing?.favourite;
  if (!favourite && !existing?.status) {
    removeBook(book.id, book.source);
  } else {
    upsertBook({ ...book, favourite });
  }
  return favourite;
}

export function addToReadingList(book, status = 'want') {
  const existing = findBook(book.id, book.source);
  upsertBook({ ...book, status: existing?.status || status });
}

export function setStatus(id, source, status) {
  const existing = findBook(id, source);
  if (existing) {
    upsertBook({ ...existing, status });
  }
}

export function removeFromReadingList(id, source) {
  const existing = findBook(id, source);
  if (!existing) return;
  if (existing.favourite) {
    upsertBook({ ...existing, status: '' });
  } else {
    removeBook(id, source);
  }
}
