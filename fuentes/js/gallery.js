const imgBase = 'assets/img/';
const stem = file => file.replace(/\.(jpe?g|png)$/i, '');
const full = file => `${imgBase}${stem(file)}.webp`;
const thumb = file => `${imgBase}t/${stem(file)}.webp`;
const grid = document.querySelector('#work-grid');
const status = document.querySelector('#gallery-status');
const filterButtons = [...document.querySelectorAll('button[data-filter]')];
const moreButton = document.querySelector('#gallery-more');
let activeFilter = 'todos';
const pageSize = 12;
let visibleLimit = pageSize;
const progressKey = 'wuara-portfolio-progress';

try {
  const savedProgress = JSON.parse(sessionStorage.getItem(progressKey) || 'null');
  if (savedProgress && filterButtons.some(button => button.dataset.filter === savedProgress.filter)) {
    activeFilter = savedProgress.filter;
    const savedLimit = Number(savedProgress.visibleLimit);
    if (Number.isSafeInteger(savedLimit) && savedLimit >= pageSize) visibleLimit = savedLimit;
  }
} catch {}

const makeSingles = (prefix, numbers, category, description) => numbers.map(number => ({
  type: 'single',
  file: `${prefix}${number}.jpg`,
  category,
  alt: `${description} ${number}`
}));

const singles = [
  ...makeSingles('color', [1, 2, 3, 4, 5, 7, 8, 9], 'color', 'Tatuaje a color sobre la piel, pieza'),
  ...makeSingles('sombra', [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 16, 17, 18, 19, 21, 22, 23, 24, 25, 26, 27, 29, 30, 31, 32], 'sombras', 'Tatuaje de sombras en tinta negra, pieza'),
  ...makeSingles('sombraycolor', [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15], 'color', 'Tatuaje de sombras y color, pieza'),
  { type: 'single', file: 'destacada2.jpg', category: 'sombras', alt: 'Tatuaje destacado de realismo en sombras' },
  ...makeSingles('destacada', [3, 4, 5], 'personalizados', 'Diseño personalizado destacado, pieza'),
  { type: 'single', file: 'destacada.jpg', category: 'personalizados', alt: 'Diseño personalizado destacado de Wuara Tattoo' },
];

const pairs = [1, 2, 3].map(number => ({
  type: 'pair', category: 'cover-up',
  before: `coverantes${number}.jpg`, after: `coverdespues${number}.jpg`,
  beforeAlt: `Tatuaje antes del Cover Up, pareja ${number}`,
  afterAlt: `Resultado del Cover Up, pareja ${number}`
}));

const groups = [
  singles.filter(item => item.category === 'color'),
  singles.filter(item => item.category === 'sombras'),
  pairs,
  singles.filter(item => item.category === 'personalizados')
];
const items = [];
for (let index = 0; groups.some(group => index < group.length); index += 1) {
  for (const group of groups) if (group[index]) items.push(group[index]);
}

function addSingle(item) {
  const link = document.createElement('a');
  link.className = 'gallery-item gallery-photo m-zoom';
  link.href = full(item.file);
  link.setAttribute('aria-label', `Ver en grande: ${item.alt}`);
  link.dataset.category = item.category;
  link.dataset.galleryItem = '';
  link.dataset.lightboxPhoto = '';
  const image = document.createElement('img');
  image.src = thumb(item.file);
  image.alt = item.alt;
  image.loading = 'lazy';
  image.decoding = 'async';
  link.append(image);
  grid.append(link);
}

function addPair(item) {
  const article = document.createElement('article');
  article.className = 'gallery-item gallery-pair';
  article.dataset.category = item.category;
  article.dataset.galleryItem = '';
  article.setAttribute('aria-label', 'Cover Up, antes y después');
  article.innerHTML = `
    <div class="pair-labels"><span>Antes</span><span>Después</span></div>
    <div class="pair-images">
      <a class="pair-photo m-zoom" href="${full(item.before)}" data-lightbox-photo aria-label="Ver antes del Cover Up">
        <img src="${thumb(item.before)}" alt="${item.beforeAlt}" loading="lazy" decoding="async">
      </a>
      <a class="pair-photo m-zoom" href="${full(item.after)}" data-lightbox-photo aria-label="Ver resultado del Cover Up">
        <img src="${thumb(item.after)}" alt="${item.afterAlt}" loading="lazy" decoding="async">
      </a>
    </div>`;
  grid.append(article);
}

for (const item of items) item.type === 'pair' ? addPair(item) : addSingle(item);
const galleryItems = [...grid.querySelectorAll('[data-gallery-item]')];

function render() {
  grid.dataset.filter = activeFilter;
  const matching = galleryItems.filter(item => activeFilter === 'todos'
    ? item.dataset.category !== 'cover-up'
    : item.dataset.category === activeFilter);
  const itemPhotoCount = item => item.classList.contains('gallery-pair') ? 2 : 1;
  const visibleItems = new Set();
  let shownPhotoCount = 0;
  for (const item of matching) {
    const itemCount = itemPhotoCount(item);
    if (shownPhotoCount + itemCount > visibleLimit) break;
    visibleItems.add(item);
    shownPhotoCount += itemCount;
  }
  for (const item of galleryItems) {
    const isVisible = visibleItems.has(item);
    item.dataset.galleryVisible = String(isVisible);
    item.hidden = !isVisible;
  }
  const photoCount = matching.reduce((total, item) => total + (item.classList.contains('gallery-pair') ? 2 : 1), 0);
  status.textContent = activeFilter === 'todos'
    ? `Mostrando ${shownPhotoCount} de ${photoCount} fotos. Los trabajos de Cover Up están en su categoría.`
    : `Mostrando ${shownPhotoCount} de ${photoCount} fotos de ${activeFilter.replace('-', ' ')}.`;
  if (moreButton) moreButton.hidden = shownPhotoCount >= photoCount;
  try {
    sessionStorage.setItem(progressKey, JSON.stringify({ filter: activeFilter, visibleLimit }));
  } catch {}
}

moreButton?.addEventListener('click', () => {
  visibleLimit += pageSize;
  render();
});

for (const button of filterButtons) {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    visibleLimit = pageSize;
    for (const other of filterButtons) {
      const selected = other === button;
      other.classList.toggle('is-selected', selected);
      other.setAttribute('aria-pressed', String(selected));
    }
    render();
  });
}

for (const button of filterButtons) {
  const selected = button.dataset.filter === activeFilter;
  button.classList.toggle('is-selected', selected);
  button.setAttribute('aria-pressed', String(selected));
}

render();

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  grid.dataset.revealEnabled = 'true';
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-revealed');
      revealObserver.unobserve(entry.target);
    }
  }, { threshold: 0.16, rootMargin: '0px 0px -4% 0px' });

  galleryItems.forEach((item, index) => {
    item.dataset.reveal = '';
    item.style.setProperty('--reveal-delay', `${(index % 4) * 55}ms`);
    revealObserver.observe(item);
  });
}
