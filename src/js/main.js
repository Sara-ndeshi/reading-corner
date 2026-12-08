import { searchBooks } from "./api.js";
import { renderBooks, renderCategories, showStatus } from "./ui.js";

const bookList = document.querySelector("#book-list");
const heading = document.querySelector("#results-heading");
const categoryList = document.querySelector("#category-list");

async function loadBooks(query, title) {
  heading.textContent = title;
  bookList.innerHTML = "";
  showStatus("Loading books...");
  try {
    const books = await searchBooks(query);
    if (books.length === 0) {
      showStatus("No books found. Try another search.");
      return;
    }
    showStatus("");
    renderBooks(books, bookList);
  } catch (error) {
    showStatus("Sorry, we could not load books right now. Please try again.");
    console.error(error);
  }
}

async function loadCategories() {
  const response = await fetch("/data/categories.json");
  const categories = await response.json();
  renderCategories(categories, categoryList);
}

categoryList.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (button) {
    loadBooks(
      `subject:${button.dataset.subject}`,
      `${button.textContent} books`,
    );
  }
});

document.querySelector("#search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const term = document.querySelector("#search-input").value.trim();
  if (term) {
    loadBooks(term, `Results for ${term}`);
  }
});

loadBooks("subject:children", "Featured books");
loadCategories();
