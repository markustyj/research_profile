document.addEventListener("DOMContentLoaded", () => {
  document.documentElement.classList.add("js");

  if (window.lucide) {
    window.lucide.createIcons();
  }

  document.querySelector("#year").textContent = new Date().getFullYear();

  const root = document.documentElement;
  const parallaxMedia = window.matchMedia(
    "(min-width: 721px) and (prefers-reduced-motion: no-preference)",
  );
  let parallaxFrame = null;

  const updateParallax = () => {
    const scroll = Math.max(0, window.scrollY);
    root.style.setProperty("--portrait-offset", `${-Math.min(scroll / 60, 10)}px`);
    parallaxFrame = null;
  };

  const scheduleParallax = () => {
    if (parallaxFrame === null) {
      parallaxFrame = window.requestAnimationFrame(updateParallax);
    }
  };

  const syncParallax = () => {
    root.classList.toggle("parallax-enabled", parallaxMedia.matches);
    window.removeEventListener("scroll", scheduleParallax);
    if (parallaxFrame !== null) {
      window.cancelAnimationFrame(parallaxFrame);
      parallaxFrame = null;
    }
    if (parallaxMedia.matches) {
      updateParallax();
      window.addEventListener("scroll", scheduleParallax, { passive: true });
    } else {
      root.style.removeProperty("--portrait-offset");
    }
  };

  parallaxMedia.addEventListener("change", syncParallax);
  syncParallax();

  const setPreviewHeight = (details, height) => {
    details.closest(".publication-with-preview").style.setProperty(
      "--publication-preview-height",
      `${Math.floor(height)}px`,
    );
  };

  const previewObserver = new ResizeObserver((entries) => {
    entries.forEach((entry) => {
      setPreviewHeight(entry.target, entry.contentRect.height);
    });
  });

  document.querySelectorAll(".publication-with-preview .publication-details").forEach((details) => {
    setPreviewHeight(details, details.getBoundingClientRect().height);
    previewObserver.observe(details);
  });

  document.querySelectorAll(".news-list").forEach((list) => {
    const scrollMoreButton = list.closest(".news-panel").querySelector(".news-scroll-cue");
    const updateScrollState = () => {
      const canScrollDown = list.scrollTop + list.clientHeight < list.scrollHeight - 1;
      list.classList.toggle("can-scroll-up", list.scrollTop > 1);
      list.classList.toggle("can-scroll-down", canScrollDown);
      scrollMoreButton.disabled = !canScrollDown;
    };
    updateScrollState();
    list.addEventListener("scroll", updateScrollState, { passive: true });
    new ResizeObserver(updateScrollState).observe(list);
    scrollMoreButton.addEventListener("click", () => {
      list.scrollBy({
        top: list.clientHeight * 0.8,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 },
  );

  document.querySelectorAll(".reveal").forEach((element) => {
    const bounds = element.getBoundingClientRect();
    if (bounds.top >= window.innerHeight || bounds.bottom <= 0) {
      element.classList.add("pending");
      observer.observe(element);
    }
  });
});