# Reading Corner

A responsive book discovery app for school learners. Learners can search for books, browse categories, see details about each book, save favourites and keep a reading list with their progress.

**Live site:** <your Render address>

## Features

- Search by title, author or keyword, and browse six categories
- Featured books and a View more button for extra results
- Book details page with a description, publisher, page count and preview link
- Favourites and a reading list (Want to Read, Currently Reading, Completed) saved on the device
- Surprise Me button for a random book
- Responsive layout with a mobile menu, keyboard support and a skip link

## APIs

- **Open Library** for search results, subjects and cover images
- **Google Books** for extra details when a book is opened (ISBN first, then title and author)

## Built with

HTML, CSS (nested CSS, custom properties, animation) and vanilla JavaScript with ES Modules, using Vite.

## Run it locally

1. `npm install`
2. Create a `.env` file with `VITE_GOOGLE_BOOKS_KEY=<your key>`
3. `npm run dev`

## Notes

- Saved books are stored in the browser (localStorage) and are not shared between devices.
- Age filtering on API results is limited, so results are reviewed but not guaranteed to suit every age group.
