export async function loadTemplate(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Could not load template: ${path}`);
  }
  return response.text();
}

export function renderWithTemplate(template, parentElement, data, callback) {
  parentElement.innerHTML = template;
  if (callback) {
    callback(data);
  }
}

// marks the link for the page the learner is on
function markCurrentPage() {
  const current =
    window.location.pathname === '/' ? '/index.html' : window.location.pathname;
  document.querySelectorAll('#main-header nav a').forEach((link) => {
    const url = new URL(link.href);
    if (url.pathname === current && !url.hash) {
      link.setAttribute('aria-current', 'page');
    }
  });
}

// opens and closes the menu on small screens
function setupMenu() {
  const toggle = document.querySelector('#main-header .menu-toggle');
  const nav = document.querySelector('#main-nav');
  if (!toggle || !nav) return;
  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });
}

function initHeader() {
  markCurrentPage();
  setupMenu();
}

export async function loadHeaderFooter() {
  const headerElement = document.querySelector('#main-header');
  const footerElement = document.querySelector('#main-footer');

  try {
    const [headerTemplate, footerTemplate] = await Promise.all([
      loadTemplate('/partials/header.html'),
      loadTemplate('/partials/footer.html'),
    ]);
    renderWithTemplate(headerTemplate, headerElement, null, initHeader);
    renderWithTemplate(footerTemplate, footerElement);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(error);
  }
}
