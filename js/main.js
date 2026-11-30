/* ==========================================================================
   JPS Event Management - Main UI Interactions
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initLazyBackgroundVideos();
  initScrollReveals();
  initCounters();
  initTestimonialsCarousel();
  initFaqAccordion();
});

function initLazyBackgroundVideos() {
  const videos = document.querySelectorAll("video[data-lazy-video]");
  if (!videos.length) return;

  const loadVideo = (video) => {
    const source = video.querySelector("source[data-src]");
    if (!source) return;

    source.src = source.dataset.src;
    source.removeAttribute("data-src");
    video.load();
  };

  if (!("IntersectionObserver" in window)) {
    videos.forEach(loadVideo);
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          loadVideo(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "200px 0px" }
  );

  videos.forEach((video) => observer.observe(video));
}

/* --------------------------------------------------------------------------
   1. Scroll Reveal Animations
   -------------------------------------------------------------------------- */
function initScrollReveals() {
  const revealItems = document.querySelectorAll(".reveal");
  if (!revealItems.length) return;

  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealItems.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   2. Animated Stat Counters
   -------------------------------------------------------------------------- */
function initCounters() {
  const counters = document.querySelectorAll(".stat-number[data-target]");
  if (!counters.length) return;

  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.target || "0");
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const useCommas = el.dataset.comma === "true";
    const duration = 1600;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;

      let formatted = decimals > 0
        ? current.toFixed(decimals)
        : Math.round(current).toString();

      if (useCommas && decimals === 0) {
        formatted = Number(formatted).toLocaleString("en-US");
      }

      el.textContent = formatted;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = decimals > 0
          ? target.toFixed(decimals)
          : useCommas
            ? target.toLocaleString("en-US")
            : String(target);
      }
    };

    requestAnimationFrame(step);
  };

  if (!("IntersectionObserver" in window)) {
    counters.forEach(animateCounter);
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

/* --------------------------------------------------------------------------
   3. Testimonials Carousel
   -------------------------------------------------------------------------- */
function initTestimonialsCarousel() {
  const track = document.querySelector(".testimonials-track");
  const slides = document.querySelectorAll(".review-slide");
  const prevBtn = document.querySelector(".slider-btn--prev");
  const nextBtn = document.querySelector(".slider-btn--next");
  const dotsWrap = document.querySelector(".slider-dots");

  if (!track || !slides.length) return;

  let currentIndex = 0;

  const getVisibleCount = () => {
    if (window.innerWidth <= 767) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  };

  const getMaxIndex = () => Math.max(0, slides.length - getVisibleCount());

  const buildDots = () => {
    if (!dotsWrap) return;
    const maxIdx = getMaxIndex();
    dotsWrap.innerHTML = "";
    for (let i = 0; i <= maxIdx; i++) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "slider-dot" + (i === currentIndex ? " is-active" : "");
      dot.setAttribute("aria-label", `Go to review group ${i + 1}`);
      dot.addEventListener("click", () => goToSlide(i));
      dotsWrap.appendChild(dot);
    }
  };

  const updateCarousel = () => {
    const visible = getVisibleCount();
    const maxIdx = getMaxIndex();
    if (currentIndex > maxIdx) currentIndex = maxIdx;
    if (currentIndex < 0) currentIndex = 0;

    const shiftPercent = (100 / visible) * currentIndex;
    track.style.transform = `translateX(-${shiftPercent}%)`;

    if (dotsWrap) {
      dotsWrap.querySelectorAll(".slider-dot").forEach((dot, idx) => {
        dot.classList.toggle("is-active", idx === currentIndex);
      });
    }
  };

  const goToSlide = (index) => {
    const maxIdx = getMaxIndex();
    if (index > maxIdx) {
      currentIndex = 0;
    } else if (index < 0) {
      currentIndex = maxIdx;
    } else {
      currentIndex = index;
    }
    updateCarousel();
  };

  if (prevBtn) {
    prevBtn.addEventListener("click", () => goToSlide(currentIndex - 1));
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => goToSlide(currentIndex + 1));
  }

  window.addEventListener("resize", () => {
    buildDots();
    updateCarousel();
  });

  buildDots();
  updateCarousel();
}

/* --------------------------------------------------------------------------
   4. FAQ Accordion (One Open Per Column)
   -------------------------------------------------------------------------- */
function initFaqAccordion() {
  const faqLists = document.querySelectorAll(".faq-list");
  if (!faqLists.length) return;

  faqLists.forEach((list) => {
    const items = list.querySelectorAll(".faq-item");
    items.forEach((item) => {
      item.addEventListener("toggle", () => {
        if (!item.open) return;
        items.forEach((other) => {
          if (other !== item && other.open) {
            other.open = false;
          }
        });
      });
    });
  });
}
