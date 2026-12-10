import { searchBooks } from './api.js';
import { loadHeaderFooter } from './utils.js';
import {
  renderBooks,
  appendBooks,
  renderCategories,
  showStatus,
  bookDetailsUrl,
} from './ui.js';
import { toggleFavourite, addToReadingList } from './reading-list.js';

loadHeaderFooter();

const bookList = document.querySelector('#book-list');
const heading = document.querySelector('#results-heading');
const categoryList = document.querySelector('#category-list');
const viewMoreButton = document.querySelector('#view-more');

let currentBooks = [];
let currentQuery = '';
let currentLimit = 8;
let currentPage = 1;

async function loadBooks(query, title, limit = 8) {
  heading.textContent = title;
  bookList.innerHTML = '';
  currentBooks = [];
  currentQuery = query;
  currentLimit = limit;
  currentPage = 1;
  viewMoreButton.hidden = true;
  showStatus('Loading books...');
  try {
    const books = await searchBooks(query, limit, { page: 1 });
    if (books.length === 0) {
      showStatus('No books found. Try another search.');
      return;
    }
    currentBooks = books;
    showStatus('');
    renderBooks(books, bookList);
    viewMoreButton.hidden = books.length < limit;
  } catch (error) {
    showStatus('Sorry, we could not load books right now. Please try again.');
    console.error(error);
  }
}

async function loadMore() {
  viewMoreButton.disabled = true;
  showStatus('Loading more books...');
  try {
    currentPage += 1;
    const books = await searchBooks(currentQuery, currentLimit, {
      page: currentPage,
    });
    currentBooks = [...currentBooks, ...books];
    showStatus('');
    appendBooks(books, bookList);
    viewMoreButton.hidden = books.length < currentLimit;
  } catch (error) {
    currentPage -= 1;
    showStatus('Sorry, we could not load more books right now.');
    console.error(error);
  } finally {
    viewMoreButton.disabled = false;
  }
}

async function loadCategories() {
  const response = await fetch('/data/categories.json');
  const categories = await response.json();
  renderCategories(categories, categoryList);
}

categoryList.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button) {
    loadBooks(
      `subject:${button.dataset.subject}`,
      `${button.textContent} books`,
    );
  }
});

document.querySelector('#search-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const term = document.querySelector('#search-input').value.trim();
  if (term) {
    loadBooks(term, `Results for ${term}`);
  }
});

viewMoreButton.addEventListener('click', loadMore);

bookList.addEventListener('click', (event) => {
  const card = event.target.closest('.book-card');
  if (!card) return;
  const book = currentBooks.find((b) => b.id === card.dataset.bookId);
  if (!book) return;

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

document.querySelector('#surprise-btn').addEventListener('click', () => {
  if (currentBooks.length === 0) {
    showStatus('Load some books first, then try Surprise Me.');
    return;
  }
  const randomBook =
    currentBooks[Math.floor(Math.random() * currentBooks.length)];
  window.location.href = bookDetailsUrl(randomBook);
});

loadBooks('subject:children', 'Featured books', 4);
loadCategories();
