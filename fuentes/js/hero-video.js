const heroVideo = document.querySelector("[data-hero-reel]");

const conn = navigator.connection;
const saveData = !!conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ""));

if (heroVideo && saveData) {
  heroVideo.removeAttribute("autoplay");
  heroVideo.preload = "none";
  heroVideo.querySelectorAll("source").forEach(s => s.remove());
  heroVideo.load();
} else if (heroVideo) {
  const desktopClips = [
    "assets/videos/wuara-01.mp4",
    "assets/videos/wuara-02.mp4",
    "assets/videos/wuara-03.mp4",
    "assets/videos/wuara-04.mp4",
  ];
  const mobileClips = [
    "assets/videos/wuara-mobile-01.mp4",
    "assets/videos/wuara-mobile-02.mp4",
    "assets/videos/wuara-mobile-03.mp4",
    "assets/videos/wuara-mobile-04.mp4",
  ];
  const hero = heroVideo.closest(".hero");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileViewport = window.matchMedia("(max-width: 760px)");
  let activeClips = mobileViewport.matches ? mobileClips : desktopClips;
  let activeVideo = heroVideo;
  let bufferVideo = document.createElement("video");
  let nextClip = 1;
  let pendingClip = null;
  let switchPending = false;

  bufferVideo.className = "hero-video__media";
  bufferVideo.muted = true;
  bufferVideo.playsInline = true;
  bufferVideo.preload = "auto";
  bufferVideo.setAttribute("aria-hidden", "true");
  bufferVideo.tabIndex = -1;
  heroVideo.parentElement.append(bufferVideo);

  const tryMobileFallback = () => false;

  const prepareNextClip = () => {
    if (reduceMotion.matches) return;

    const clip = activeClips[nextClip];
    if (!clip) return;
    if (bufferVideo.dataset.clipPath === clip && bufferVideo.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) return;

    bufferVideo.pause();
    bufferVideo.removeAttribute("src");
    bufferVideo.load();
    delete bufferVideo.dataset.clipPath;
    bufferVideo.dataset.clipIndex = String(nextClip);
    bufferVideo.dataset.clipPath = clip;
    bufferVideo.src = clip;
    bufferVideo.load();
  };

  let preloadTimer = 0;
  const scheduleNextClip = () => {
    window.clearTimeout(preloadTimer);
    if (reduceMotion.matches) return;

    preloadTimer = window.setTimeout(() => {
      if (!activeVideo.paused) prepareNextClip();
    }, 1800);
  };

  const promoteBuffer = () => {
    if (!switchPending || bufferVideo.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) return;
    switchPending = false;

    const outgoingVideo = activeVideo;
    activeVideo = bufferVideo;
    bufferVideo = outgoingVideo;
    activeVideo.classList.add("hero-video__media--active");
    bufferVideo.classList.remove("hero-video__media--active");
    nextClip = (pendingClip + 1) % activeClips.length;
    activeVideo.play().catch(() => {
      if (!tryMobileFallback(activeVideo)) hero?.classList.add("hero--video-unavailable");
    });

    window.setTimeout(() => {
      bufferVideo.pause();
      bufferVideo.removeAttribute("src");
      bufferVideo.load();
      delete bufferVideo.dataset.clipPath;
    }, 260);
  };

  const playNextClip = () => {
    pendingClip = nextClip;
    switchPending = true;
    promoteBuffer();
  };

  const handleVideoError = (event) => {
    const video = event.currentTarget;
    if (tryMobileFallback(video)) return;

    if (event.currentTarget === activeVideo || switchPending) {
      hero?.classList.add("hero--video-unavailable");
    }
  };

  const changeVideoFormat = (event) => {
    window.clearTimeout(preloadTimer);
    activeClips = event.matches ? mobileClips : desktopClips;
    nextClip = 1;
    switchPending = false;
    activeVideo.src = activeClips[0];
    activeVideo.dataset.clipPath = activeClips[0];
    activeVideo.dataset.clipIndex = "0";
    activeVideo.load();
    if (!reduceMotion.matches) {
      activeVideo.play().catch(() => {
        if (!tryMobileFallback(activeVideo)) hero?.classList.add("hero--video-unavailable");
      });
    }
    bufferVideo.pause();
    bufferVideo.removeAttribute("src");
    bufferVideo.load();
    delete bufferVideo.dataset.clipPath;
  };

  heroVideo.classList.add("hero-video__media--active");
  heroVideo.autoplay = false;
  heroVideo.dataset.clipPath = activeClips[0];
  heroVideo.dataset.clipIndex = "0";
  for (const video of [heroVideo, bufferVideo]) {
    video.addEventListener("playing", scheduleNextClip);
    video.addEventListener("ended", playNextClip);
    video.addEventListener("error", handleVideoError);
    video.addEventListener("canplay", promoteBuffer);
  }
  mobileViewport.addEventListener("change", changeVideoFormat);

  const htmlClip = [...heroVideo.querySelectorAll("source")]
    .find(source => !source.media || window.matchMedia(source.media).matches)?.getAttribute("src");
  if (htmlClip !== activeClips[0]) heroVideo.src = activeClips[0];
  if (reduceMotion.matches) {
    heroVideo.pause();
  } else {
    heroVideo.play().catch(() => {
      if (!tryMobileFallback(heroVideo)) hero?.classList.add("hero--video-unavailable");
    });
  }

  if ('IntersectionObserver' in window && hero) {
    new IntersectionObserver(([entry]) => {
      if (reduceMotion.matches) return;
      if (entry.isIntersecting) activeVideo.play().catch(() => {});
      else activeVideo.pause();
    }, { threshold: 0.05 }).observe(hero);
  }
}
