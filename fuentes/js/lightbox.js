const dialog = document.querySelector('#lightbox');
const image = dialog?.querySelector('.lightbox__image');
const closeButton = dialog?.querySelector('[data-lightbox-close]');
const previousButton = dialog?.querySelector('[data-lightbox-prev]');
const nextButton = dialog?.querySelector('[data-lightbox-next]');
let photos = [];
let current = 0;
let opener = null;
let lockedScrollY = 0;
let openerViewportTop = 0;
let previousBodyStyles = null;
let swipeStart = null;

function lockPageScroll(trigger) {
  const body = document.body;
  lockedScrollY = window.scrollY;
  openerViewportTop = trigger.getBoundingClientRect().top;
  previousBodyStyles = {
    position: body.style.position,
    top: body.style.top,
    left: body.style.left,
    right: body.style.right,
    width: body.style.width,
    overflow: body.style.overflow,
  };
  body.style.position = 'fixed';
  body.style.top = `-${lockedScrollY}px`;
  body.style.left = '0';
  body.style.right = '0';
  body.style.width = '100%';
  body.style.overflow = 'hidden';
}

function jumpTo(top) {
  const root = document.documentElement;
  const previousBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  window.scrollTo({ top, left: 0, behavior: 'instant' });
  root.style.scrollBehavior = previousBehavior;
}

function unlockPageScroll() {
  if (!previousBodyStyles) return;
  Object.assign(document.body.style, previousBodyStyles);
  previousBodyStyles = null;
  jumpTo(lockedScrollY);
}

function closeLightbox() {
  if (!dialog?.open) return;
  dialog.close();
}

function visiblePhotos(trigger) {
  const visibleItems = [...document.querySelectorAll('#work-grid .gallery-item[data-gallery-visible="true"]')];
  const links = visibleItems.flatMap(item => item.matches('a[data-lightbox-photo]')
    ? [item]
    : [...item.querySelectorAll('a[data-lightbox-photo]')]);
  if (trigger && !links.includes(trigger)) links.push(trigger);
  return links;
}

function show(index) {
  if (!photos.length) return;
  current = (index + photos.length) % photos.length;
  const link = photos[current];
  const thumb = link.querySelector('img');
  image.src = link.href;
  image.alt = thumb?.alt || 'Tatuaje de Wuara';
  previousButton.disabled = photos.length < 2;
  nextButton.disabled = photos.length < 2;
}

document.addEventListener('click', event => {
  const link = event.target.closest?.('a[data-lightbox-photo]');
  if (!link || !dialog?.showModal) return;
  event.preventDefault();
  photos = visiblePhotos(link);
  current = photos.indexOf(link);
  if (current < 0) {
    photos = [link];
    current = 0;
  }
  opener = link;
  show(current);
  lockPageScroll(link);
  dialog.showModal();
  closeButton.focus({ preventScroll: true });
});

closeButton?.addEventListener('click', closeLightbox);
previousButton?.addEventListener('click', () => show(current - 1));
nextButton?.addEventListener('click', () => show(current + 1));
dialog?.addEventListener('click', event => {
  if (event.target === dialog) closeLightbox();
});
dialog?.addEventListener('cancel', event => {
  event.preventDefault();
  closeLightbox();
});
dialog?.addEventListener('close', () => {
  image.removeAttribute('src');
  const returnFocusTo = opener;
  opener = null;
  returnFocusTo?.focus({ preventScroll: true });
  unlockPageScroll();
  if (returnFocusTo?.isConnected) {
    const positionCorrection = returnFocusTo.getBoundingClientRect().top - openerViewportTop;
    if (Math.abs(positionCorrection) > 1) {
      jumpTo(window.scrollY + positionCorrection);
    }
  }
  openerViewportTop = 0;
});

function viewportIsZoomed() {
  return (window.visualViewport?.scale ?? 1) > 1.01;
}

dialog?.addEventListener('touchstart', event => {
  if (event.target.closest?.('button') || event.touches.length !== 1 || viewportIsZoomed()) {
    swipeStart = null;
    return;
  }
  const touch = event.touches[0];
  swipeStart = { x: touch.clientX, y: touch.clientY };
}, { passive: true });

dialog?.addEventListener('touchmove', event => {
  if (!swipeStart) return;
  if (event.touches.length !== 1 || viewportIsZoomed()) {
    swipeStart = null;
    return;
  }
  const touch = event.touches[0];
  const deltaX = touch.clientX - swipeStart.x;
  const deltaY = touch.clientY - swipeStart.y;
  if (Math.abs(deltaY) > Math.abs(deltaX) * 1.15) swipeStart = null;
}, { passive: true });

dialog?.addEventListener('touchend', event => {
  const start = swipeStart;
  swipeStart = null;
  if (!start || event.changedTouches.length !== 1 || viewportIsZoomed()) return;
  const touch = event.changedTouches[0];
  const deltaX = touch.clientX - start.x;
  const deltaY = touch.clientY - start.y;
  if (Math.abs(deltaX) < 64 || Math.abs(deltaX) < Math.abs(deltaY) * 1.35) return;
  show(current + (deltaX < 0 ? 1 : -1));
}, { passive: true });

dialog?.addEventListener('touchcancel', () => { swipeStart = null; }, { passive: true });
