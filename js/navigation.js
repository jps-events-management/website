/* ==========================================================================
   JPS Event Management - Navigation & Side Drawer
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".site-header");
  const mobileToggle = document.querySelector(".mobile-menu-toggle");
  const mobileDropdown = document.querySelector(".mobile-nav-dropdown");
  const drawerTrigger = document.querySelector(".drawer-trigger");
  const infoDrawer = document.getElementById("info-drawer");
  const drawerBackdrop = document.getElementById("drawer-backdrop");
  const drawerClose = document.querySelector(".drawer-close");

  /* Sticky header background on scroll */
  const updateHeaderOnScroll = () => {
    if (!header) return;
    if (window.scrollY > 40) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  };

  window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });
  updateHeaderOnScroll();

  /* Mobile menu toggle */
  const setMobileMenuState = (open) => {
    if (!mobileToggle || !mobileDropdown) return;
    mobileDropdown.classList.toggle("is-open", open);
    mobileToggle.setAttribute("aria-expanded", String(open));
    mobileDropdown.setAttribute("aria-hidden", String(!open));

    const icon = mobileToggle.querySelector("i");
    if (icon) {
      icon.classList.toggle("fa-bars", !open);
      icon.classList.toggle("fa-times", open);
    }
  };

  if (mobileToggle && mobileDropdown) {
    mobileToggle.addEventListener("click", () => {
      const isOpen = mobileDropdown.classList.contains("is-open");
      setMobileMenuState(!isOpen);
    });

    mobileDropdown.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMobileMenuState(false));
    });
  }

  /* Side Info Drawer */
  const setDrawerState = (open) => {
    if (!infoDrawer || !drawerBackdrop) return;
    infoDrawer.classList.toggle("is-open", open);
    drawerBackdrop.classList.toggle("is-open", open);
    infoDrawer.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
  };

  if (drawerTrigger) {
    drawerTrigger.addEventListener("click", () => setDrawerState(true));
  }

  if (drawerClose) {
    drawerClose.addEventListener("click", () => setDrawerState(false));
  }

  if (drawerBackdrop) {
    drawerBackdrop.addEventListener("click", () => setDrawerState(false));
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setDrawerState(false);
      setMobileMenuState(false);
    }
  });
});
