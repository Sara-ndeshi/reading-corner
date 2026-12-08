import { coverUrl } from "./api.js";

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

export function showStatus(message) {
  document.querySelector("#status").textContent = message;
}

export function bookCardTemplate(book) {
  const title = escapeHtml(book.title);
  const author = escapeHtml(
    book.author_name ? book.author_name[0] : "Unknown author",
  );
  const year = book.first_publish_year ?? "";
  const image = book.cover_i
    ? `<img src="${coverUrl(book.cover_i)}" alt="Cover of ${title}" loading="lazy" />`
    : '<div class="no-cover">No cover available</div>';

  return `<li class="book-card" data-book-id="${book.key}" data-source="openlibrary">
    ${image}
    <h3>${title}</h3>
    <p>${author}</p>
    <p class="year">${year}</p>
  </li>`;
}

export function renderBooks(books, container) {
  container.innerHTML = books.map(bookCardTemplate).join("");
}

export function renderCategories(categories, container) {
  container.innerHTML = categories
    .map(
      (c) =>
        `<button type="button" data-subject="${c.subject}">${c.name}</button>`,
    )
    .join("");
}
