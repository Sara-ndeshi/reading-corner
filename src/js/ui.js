import { coverUrl } from './api.js';
import { findBook } from './storage.js';

export function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function showStatus(message) {
  document.querySelector('#status').textContent = message;
}

export function bookDetailsUrl(book) {
  const params = new URLSearchParams({
    id: book.id,
    title: book.title,
    author: book.author,
    cover: book.coverId ?? '',
    year: book.year ?? '',
    isbn: book.isbn ?? '',
  });
  return `/book.html?${params.toString()}`;
}

export function bookCardTemplate(book) {
  const title = escapeHtml(book.title);
  const author = escapeHtml(book.author);
  const detailsUrl = escapeHtml(bookDetailsUrl(book));
  const saved = findBook(book.id, book.source);
  const isFavourite = saved?.favourite === true;
  const inList = Boolean(saved?.status);
  const image = book.coverId
    ? `<img src="${coverUrl(book.coverId)}" alt="Cover of ${title}" loading="lazy" />`
    : '<div class="no-cover">No cover</div>';

  return `<li class="book-card" data-book-id="${escapeHtml(book.id)}">
    <a class="cover-link" href="${detailsUrl}" tabindex="-1" aria-hidden="true">${image}</a>
    <div class="book-info">
      <h3><a class="book-link" href="${detailsUrl}">${title}</a></h3>
      <p class="author">${author}</p>
      <p class="year">${escapeHtml(book.year)}</p>
      <div class="card-actions">
        <a class="view-details" href="${detailsUrl}">View details &rarr;</a>
        <button type="button" class="favourite-btn" aria-pressed="${isFavourite}" aria-label="Favourite ${title}">${isFavourite ? '♥' : '♡'}</button>
        <button type="button" class="add-btn">${inList ? 'In My Reading Corner' : 'Add to My Reading Corner'}</button>
      </div>
    </div>
  </li>`;
}

export function renderBooks(books, container) {
  container.innerHTML = books.map(bookCardTemplate).join('');
}

export function appendBooks(books, container) {
  container.insertAdjacentHTML(
    'beforeend',
    books.map(bookCardTemplate).join(''),
  );
}

export function renderCategories(categories, container) {
  container.innerHTML = categories
    .map(
      (c) =>
        `<button type="button" data-subject="${escapeHtml(c.subject)}">${escapeHtml(c.name)}</button>`,
    )
    .join('');
}
