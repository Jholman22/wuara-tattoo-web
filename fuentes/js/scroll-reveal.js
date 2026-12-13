const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('IntersectionObserver' in window && !reduceMotion) {
  const targets = document.querySelectorAll([
    '.about-copy',
    '.about-portrait',
    '.detail-copy',
    '.detail-carousel',
    '.portfolio-section .section-head',
    '.portfolio-section .gallery-summary',
    '.portfolio-section .gallery-filters',
    '.closing__cta',
    '.closing__links'
  ].join(','));

  const sectionIndexes = new Map();
  for (const target of targets) {
    const section = target.closest('section, footer');
    const index = sectionIndexes.get(section) ?? 0;
    sectionIndexes.set(section, index + 1);
    target.dataset.scrollReveal = '';
    target.style.setProperty('--scroll-reveal-delay', `${index * 90}ms`);
  }

  document.documentElement.classList.add('scroll-reveal-enabled');
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-in-view');
      revealObserver.unobserve(entry.target);
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  targets.forEach(target => revealObserver.observe(target));
}
