import { getBooks, findBook } from './storage.js';
import {
  STATUSES,
  setStatus,
  removeFromReadingList,
  toggleFavourite,
} from './reading-list.js';
import { coverUrl } from './api.js';
import { escapeHtml, bookDetailsUrl } from './ui.js';
import { loadHeaderFooter } from './utils.js';

loadHeaderFooter();

const container = document.querySelector('#reading-sections');

function coverTemplate(book) {
  return book.coverId
    ? `<img src="${coverUrl(book.coverId, 'S')}" alt="Cover of ${escapeHtml(book.title)}" />`
    : '<div class="no-cover small">No cover</div>';
}

function savedBookTemplate(book) {
  const options = Object.entries(STATUSES)
    .map(
      ([value, label]) =>
        `<option value="${value}" ${book.status === value ? 'selected' : ''}>${label}</option>`,
    )
    .join('');

  return `<li class="saved-book" data-book-id="${escapeHtml(book.id)}" data-source="${escapeHtml(book.source)}">
    ${coverTemplate(book)}
    <div>
      <h3><a href="${escapeHtml(bookDetailsUrl(book))}">${escapeHtml(book.title)}</a></h3>
      <p>${escapeHtml(book.author)}</p>
      <label>Status <select class="status-select">${options}</select></label>
      <button type="button" class="remove-btn">Remove from list</button>
    </div>
  </li>`;
}

function favouriteTemplate(book) {
  return `<li class="saved-book" data-book-id="${escapeHtml(book.id)}" data-source="${escapeHtml(book.source)}">
    ${coverTemplate(book)}
    <div>
      <h3><a href="${escapeHtml(bookDetailsUrl(book))}">${escapeHtml(book.title)}</a></h3>
      <p>${escapeHtml(book.author)}</p>
      <button type="button" class="unfavourite-btn">Remove favourite</button>
    </div>
  </li>`;
}

function sectionTemplate(title, items, emptyMessage) {
  const content = items.length
    ? `<ul class="saved-list">${items.join('')}</ul>`
    : `<p class="empty">${emptyMessage}</p>`;
  return `<section class="shelf"><h2>${title}</h2>${content}</section>`;
}

function render() {
  const books = getBooks();
  const sections = Object.entries(STATUSES).map(([status, label]) =>
    sectionTemplate(
      label,
      books.filter((b) => b.status === status).map(savedBookTemplate),
      'No books here yet.',
    ),
  );
  sections.push(
    sectionTemplate(
      'Favourites',
      books.filter((b) => b.favourite).map(favouriteTemplate),
      'No favourites yet.',
    ),
  );
  container.innerHTML = sections.join('');
}

container.addEventListener('change', (event) => {
  if (event.target.classList.contains('status-select')) {
    const item = event.target.closest('.saved-book');
    setStatus(item.dataset.bookId, item.dataset.source, event.target.value);
    render();
  }
});

container.addEventListener('click', (event) => {
  const item = event.target.closest('.saved-book');
  if (!item) return;
  const { bookId, source } = item.dataset;

  if (event.target.closest('.remove-btn')) {
    removeFromReadingList(bookId, source);
    render();
  }
  if (event.target.closest('.unfavourite-btn')) {
    toggleFavourite(findBook(bookId, source));
    render();
  }
});

render();
