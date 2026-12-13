document.querySelectorAll('[data-carousel]').forEach(carousel => {
  const slides = [...carousel.querySelectorAll('[data-slide]')];
  const dots = [...carousel.querySelectorAll('[data-carousel-dot]')];
  const previous = carousel.querySelector('[data-carousel-prev]');
  const next = carousel.querySelector('[data-carousel-next]');
  const toggle = carousel.querySelector('[data-carousel-toggle]');
  const toggleLabel = carousel.querySelector('[data-carousel-toggle-label]');
  const status = carousel.querySelector('[data-carousel-status]');
  const copy = carousel.parentElement.querySelector('.detail-copy');
  const copyTitle = copy?.querySelector('[data-carousel-title]');
  const copyDescription = copy?.querySelector('[data-carousel-description]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const interval = Number(carousel.dataset.interval) || 5000;

  let activeIndex = 0;
  let userPaused = reduceMotion.matches;
  let focused = false;
  let inView = true;
  let timer = 0;
  let touchStartX = null;

  function updateControls() {
    const paused = userPaused || focused || !inView || document.hidden;
    carousel.classList.toggle('is-paused', paused);
    toggle?.setAttribute('aria-pressed', String(userPaused));
    toggle?.setAttribute('aria-label', userPaused ? 'Reanudar carrusel' : 'Pausar carrusel');
    if (toggleLabel) toggleLabel.textContent = userPaused ? 'Reanudar' : 'Pausar';
  }

  function schedule() {
    window.clearTimeout(timer);
    updateControls();
    if (userPaused || focused || !inView || document.hidden || slides.length < 2) return;
    timer = window.setTimeout(() => {
      show(activeIndex + 1, false);
      schedule();
    }, interval);
  }

  function show(index, manual = true) {
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeIndex;
      slide.classList.toggle('is-active', isActive);
      slide.setAttribute('aria-hidden', String(!isActive));
      slide.classList.remove('is-entering');
      if (isActive) {
        void slide.offsetWidth;
        slide.classList.add('is-entering');
      }
    });
    dots.forEach((dot, dotIndex) => {
      const isCurrent = dotIndex === activeIndex;
      dot.classList.toggle('is-current', isCurrent);
      dot.setAttribute('aria-current', String(isCurrent));
    });
    const activeSlide = slides[activeIndex];
    if (copyTitle && copyDescription && activeSlide) {
      copy?.classList.remove('is-changing');
      copyTitle.textContent = activeSlide.dataset.title || '';
      copyDescription.textContent = activeSlide.dataset.description || '';
      if (copy) {
        void copy.offsetWidth;
        copy.classList.add('is-changing');
      }
    }
    if (manual && status) status.textContent = activeSlide?.getAttribute('aria-label') || `Diapositiva ${activeIndex + 1}`;
  }

  previous?.addEventListener('click', () => { focused = false; show(activeIndex - 1); schedule(); });
  next?.addEventListener('click', () => { focused = false; show(activeIndex + 1); schedule(); });
  dots.forEach((dot, index) => dot.addEventListener('click', () => { focused = false; show(index); schedule(); }));

  toggle?.addEventListener('click', () => {
    userPaused = !userPaused;
    focused = false;
    schedule();
  });

  carousel.addEventListener('focusin', () => {
    focused = true;
    schedule();
  });
  carousel.addEventListener('focusout', event => {
    if (carousel.contains(event.relatedTarget)) return;
    focused = false;
    schedule();
  });
  carousel.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focused = false;
      show(activeIndex - 1);
      schedule();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      focused = false;
      show(activeIndex + 1);
      schedule();
    }
  });
  carousel.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || event.target.closest('button')) return;
    touchStartX = event.clientX;
  }, { passive: true });
  carousel.addEventListener('pointerup', event => {
    if (touchStartX === null) return;
    const delta = event.clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(delta) < 48) return;
    focused = false;
    show(activeIndex + (delta < 0 ? 1 : -1));
    schedule();
  }, { passive: true });
  carousel.addEventListener('pointercancel', () => { touchStartX = null; });

  document.addEventListener('visibilitychange', schedule);
  reduceMotion.addEventListener?.('change', event => {
    if (event.matches) userPaused = true;
    schedule();
  });

  if ('IntersectionObserver' in window) {
    const carouselObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      schedule();
    }, { threshold: 0.12 });
    carouselObserver.observe(carousel);
  }

  show(0, false);
  schedule();
});
