import { coverUrl, getBookDetails } from './api.js';
import { escapeHtml } from './ui.js';
import { findBook } from './storage.js';
import { toggleFavourite, addToReadingList } from './reading-list.js';
import { loadHeaderFooter } from './utils.js';

loadHeaderFooter();

const params = new URLSearchParams(window.location.search);
const container = document.querySelector('#book-details');

const book = {
  id: params.get('id'),
  source: 'openlibrary',
  title: params.get('title') || 'Unknown title',
  author: params.get('author') || 'Unknown author',
  coverId: params.get('cover') || null,
  year: params.get('year') || '',
  isbn: params.get('isbn') || '',
};

function stripTags(text) {
  return text
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function renderBasic() {
  const saved = findBook(book.id, book.source);
  const isFavourite = saved?.favourite === true;
  const inList = Boolean(saved?.status);
  const title = escapeHtml(book.title);
  const image = book.coverId
    ? `<img src="${coverUrl(book.coverId, 'L')}" alt="Cover of ${title}" />`
    : '<div class="no-cover">No cover available</div>';

  container.innerHTML = `
    <div class="details-cover">${image}</div>
    <div class="details-info">
      <h1>${title}</h1>
      <p class="author">by ${escapeHtml(book.author)}</p>
      <p>First published: ${escapeHtml(book.year || 'Unknown')}</p>
      <div id="extra-details"><p role="status">Loading more details...</p></div>
      <div class="details-actions">
        <button type="button" class="favourite-btn" aria-pressed="${isFavourite}" aria-label="Favourite ${title}">${isFavourite ? '♥' : '♡'}</button>
        <button type="button" class="add-btn">${inList ? 'In My Reading Corner' : 'Add to My Reading Corner'}</button>
      </div>
    </div>`;
}

function renderExtra(details) {
  const extra = document.querySelector('#extra-details');
  if (!details) {
    extra.innerHTML = '<p>No extra details are available for this book.</p>';
    return;
  }

  const description = details.description
    ? `<h2 class="about-heading">About this book</h2><p class="description">${escapeHtml(stripTags(details.description))}</p>`
    : '<h2 class="about-heading">About this book</h2><p>No description is available for this book.</p>';

  const facts = [];
  if (details.publisher) {
    facts.push(`<li>Publisher: ${escapeHtml(details.publisher)}</li>`);
  }
  if (details.pageCount) {
    facts.push(`<li>Pages: ${escapeHtml(details.pageCount)}</li>`);
  }
  if (details.categories) {
    facts.push(
      `<li>Categories: ${escapeHtml(details.categories.join(', '))}</li>`,
    );
  }
  if (details.averageRating) {
    facts.push(
      `<li>Rating: ${escapeHtml(details.averageRating)} out of 5</li>`,
    );
  }

  const linkText =
    details.source === 'Wikipedia'
      ? 'Read more on Wikipedia'
      : 'Preview this book';
  const preview =
    details.previewLink && /^https?:\/\//.test(details.previewLink)
      ? `<p><a href="${escapeHtml(details.previewLink)}" target="_blank" rel="noopener">${linkText}</a></p>`
      : '';

  const source = details.source
    ? `<p class="source">Source: ${escapeHtml(details.source)}</p>`
    : '';

  extra.innerHTML = `${description}
    ${facts.length ? `<ul class="facts">${facts.join('')}</ul>` : ''}
    ${preview}${source}`;
}

async function init() {
  if (!book.id) {
    container.innerHTML =
      '<p>No book was selected. <a href="/index.html">Go back to the home page</a> to choose one.</p>';
    return;
  }

  document.title = `${book.title} | Reading Corner`;
  renderBasic();

  try {
    const details = await getBookDetails(book);
    renderExtra(details);
  } catch (error) {
    document.querySelector('#extra-details').innerHTML =
      '<p>Extra details could not be loaded right now.</p>';
    console.error(error);
  }
}

container.addEventListener('click', (event) => {
  const heart = event.target.closest('.favourite-btn');
  if (heart) {
    const isFavourite = toggleFavourite(book);
    heart.textContent = isFavourite ? '♥' : '♡';
    heart.setAttribute('aria-pressed', String(isFavourite));
  }

  const addButton = event.target.closest('.add-btn');
  if (addButton) {
    addToReadingList(book);
    addButton.textContent = 'In My Reading Corner';
  }
});

init();
