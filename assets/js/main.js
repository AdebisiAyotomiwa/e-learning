/**
 * main.js — Skillbridge E-Learning
 * Vanilla JS only. No dependencies beyond Bootstrap (already loaded).
 * Sections:
 *  1. Navbar — shadow on scroll, active link highlight
 *  2. Logo Marquee — CSS infinite scroll via JS clone
 *  3. Scroll Reveal — IntersectionObserver fade-in-up
 *  4. Pricing Toggle — Monthly / Yearly
 *  5. FAQ Accordion — close others when one opens
 *  6. Toast Notifications — shared utility
 *  7. Hero CTA — smooth scroll to courses section
 *  8. "Get it Now" buttons — demo interaction
 */

(function () {
  'use strict';

  /* ─────────────────────────────────────────────
   * 1. NAVBAR — fixed only after promo bar scrolls out
   *
   * Behaviour:
   *  - On load: promo bar + nav both scroll normally with the page.
   *  - Once the promo bar bottom reaches the top of the viewport
   *    (scrolled off screen), the nav becomes position:fixed at top:0.
   *  - A spacer <div> matching the nav's height is inserted to stop
   *    the page content from jumping up when the nav goes fixed.
   *  - Scrolling back up past the promo bar reverses everything.
   * ───────────────────────────────────────────── */
  const navBar      = document.querySelector('.nav-bar');
  const announceBar = document.getElementById('announceBar');
  let   navSpacer   = null;

  function handleNavbarScroll() {
    if (!navBar) return;

    const promoBottom = announceBar
      ? announceBar.getBoundingClientRect().bottom
      : 0;

    const isFixed = navBar.classList.contains('nav-fixed');

    if (promoBottom <= 0 && !isFixed) {
      // Promo bar gone — fix the nav
      const navHeight = navBar.offsetHeight;
      navBar.classList.add('nav-fixed');

      // Insert spacer so page content doesn't jump
      navSpacer = document.createElement('div');
      navSpacer.id = 'nav-spacer';
      navSpacer.style.height = navHeight + 'px';
      navBar.parentNode.insertBefore(navSpacer, navBar.nextSibling);

    } else if (promoBottom > 0 && isFixed) {
      // Promo bar back in view — unfix the nav
      navBar.classList.remove('nav-fixed');
      if (navSpacer) {
        navSpacer.remove();
        navSpacer = null;
      }
    }
  }

  window.addEventListener('scroll', handleNavbarScroll, { passive: true });
  handleNavbarScroll(); // run on load in case page is refreshed mid-scroll

  /* ─────────────────────────────────────────────
   * 2. LOGO MARQUEE
   * HTML has ONE .marquee-track inside .marquee-wrapper.
   * We clone that track and append it as a sibling so
   * both tracks sit side-by-side inside the flex wrapper.
   * CSS animates each track independently with translateX(-100%)
   * on the @keyframes — this creates a seamless infinite scroll.
   * ───────────────────────────────────────────── */
  function initMarquee() {
    const wrapper = document.querySelector('.marquee-wrapper');
    const track   = wrapper && wrapper.querySelector('.marquee-track');
    if (!wrapper || !track) return;

    // Guard: only clone once (idempotent on hot-reload)
    if (wrapper.querySelectorAll('.marquee-track').length > 1) return;

    const clone = track.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    // Append clone as a sibling track inside the same wrapper
    wrapper.appendChild(clone);
  }

  initMarquee();

  /* ─────────────────────────────────────────────
   * 3. SCROLL REVEAL — IntersectionObserver
   * Add data-reveal to any element you want to animate in.
   * Supports data-reveal-delay="200" (ms) for staggering.
   * ───────────────────────────────────────────── */
  function initScrollReveal() {
    const elements = document.querySelectorAll('[data-reveal]');
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = el.dataset.revealDelay || 0;
          setTimeout(() => {
            el.classList.add('revealed');
          }, Number(delay));
          observer.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
  }

  initScrollReveal();

  /* ─────────────────────────────────────────────
   * 4. PRICING TOGGLE — Monthly / Yearly
   * Looks for [data-price-monthly] and [data-price-yearly]
   * on the price display elements.
   * ───────────────────────────────────────────── */
  function initPricingToggle() {
    const btnMonthly = document.querySelector('[data-pricing="monthly"]');
    const btnYearly  = document.querySelector('[data-pricing="yearly"]');
    if (!btnMonthly || !btnYearly) return;

    const priceEls = document.querySelectorAll('[data-price-monthly]');

    function setActive(mode) {
      // Button styles
      [btnMonthly, btnYearly].forEach((b) => {
        b.classList.remove('bg-primary', 'text-white', 'active-plan');
        b.classList.add('text-dark');
      });
      const activeBtn = mode === 'monthly' ? btnMonthly : btnYearly;
      activeBtn.classList.add('bg-primary', 'text-white', 'active-plan');
      activeBtn.classList.remove('text-dark');

      // Price values
      priceEls.forEach((el) => {
        const val = mode === 'monthly'
          ? el.dataset.priceMonthly
          : el.dataset.priceYearly;
        el.textContent = val;
      });

      // Period label
      document.querySelectorAll('[data-price-period]').forEach((el) => {
        el.textContent = mode === 'yearly' ? '/year' : '/month';
      });
    }

    btnMonthly.addEventListener('click', () => setActive('monthly'));
    btnYearly.addEventListener('click',  () => setActive('yearly'));

    // Init
    setActive('monthly');
  }

  initPricingToggle();

  /* ─────────────────────────────────────────────
   * 5. FAQ ACCORDION
   * Closes sibling <details> when one opens, so only
   * one answer is visible at a time.
   * ───────────────────────────────────────────── */
  function initFaq() {
    const allDetails = document.querySelectorAll('.faq-item');
    if (!allDetails.length) return;

    allDetails.forEach((details) => {
      details.addEventListener('toggle', () => {
        if (details.open) {
          allDetails.forEach((other) => {
            if (other !== details) other.open = false;
          });
        }
      });
    });
  }

  initFaq();

  /* ─────────────────────────────────────────────
   * 6. TOAST NOTIFICATIONS — global utility
   * Usage: window.showToast('Message', 'success' | 'error' | 'info')
   * ───────────────────────────────────────────── */
  function createToastContainer() {
    let container = document.getElementById('toast-container');
    if (container) return container;
    container = document.createElement('div');
    container.id = 'toast-container';
    container.setAttribute('aria-live', 'polite');
    document.body.appendChild(container);
    return container;
  }

  window.showToast = function (message, type = 'info', duration = 3500) {
    const container = createToastContainer();

    const toast = document.createElement('div');
    toast.className = `sb-toast sb-toast--${type}`;

    const icons = { success: '✓', error: '✕', info: 'ℹ' };
    toast.innerHTML = `
      <span class="sb-toast__icon">${icons[type] || icons.info}</span>
      <span class="sb-toast__msg">${message}</span>
      <button class="sb-toast__close" aria-label="Dismiss">&times;</button>
    `;

    toast.querySelector('.sb-toast__close').addEventListener('click', () => {
      dismissToast(toast);
    });

    container.appendChild(toast);

    // Trigger animation
    requestAnimationFrame(() => {
      requestAnimationFrame(() => toast.classList.add('sb-toast--visible'));
    });

    // Auto-dismiss
    const timer = setTimeout(() => dismissToast(toast), duration);
    toast._timer = timer;
  };

  function dismissToast(toast) {
    clearTimeout(toast._timer);
    toast.classList.remove('sb-toast--visible');
    toast.addEventListener('transitionend', () => toast.remove(), { once: true });
  }

  /* ─────────────────────────────────────────────
   * 7. HERO CTA BUTTONS — smooth scroll
   * ───────────────────────────────────────────── */
  function initHeroCta() {
    const exploreBtn = document.querySelector('[data-cta="explore"]');
    const pricingBtn = document.querySelector('[data-cta="pricing"]');

    if (exploreBtn) {
      exploreBtn.addEventListener('click', () => {
        const target = document.getElementById('courses');
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      });
    }

    if (pricingBtn) {
      pricingBtn.addEventListener('click', () => {
        const target = document.getElementById('pricing');
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      });
    }
  }

  initHeroCta();

  /* ─────────────────────────────────────────────
   * 8. COURSE "Get it Now" BUTTONS — demo UX
   * Shows a toast since there's no backend yet.
   * ───────────────────────────────────────────── */
  function initCourseButtons() {
    document.querySelectorAll('[data-course-enroll]').forEach((btn) => {
      btn.addEventListener('click', function () {
        const courseName = this.dataset.courseEnroll || 'this course';
        window.showToast(
          `You're enrolling in <strong>${courseName}</strong> — sign up to continue!`,
          'info'
        );
        // Redirect to signup after short delay
        setTimeout(() => {
          window.location.href = '/assets/pages/signup.html';
        }, 1800);
      });
    });
  }

  initCourseButtons();

  /* ─────────────────────────────────────────────
   * 9. ACTIVE NAV LINK — highlight current page
   * Only highlights links that point to a real page
   * (not hash-only anchors like href="#" or href="#courses").
   * ───────────────────────────────────────────── */
  function initActiveNav() {
    const currentPath = window.location.pathname.replace(/\/$/, '') || '/';

    document.querySelectorAll('nav a[href]').forEach((link) => {
      const raw = link.getAttribute('href');

      // Skip pure hash links — they're section anchors, not page links
      if (!raw || raw === '#' || raw.startsWith('#')) return;

      const linkPath = new URL(link.href, window.location.origin).pathname.replace(/\/$/, '');

      // Only mark active if the pathname actually matches (ignore query/hash)
      if (linkPath === currentPath) {
        link.classList.add('nav-link-active');
      }
    });
  }

  initActiveNav();

  /* ─────────────────────────────────────────────
   * 10. LAZY IMAGE POLYFILL — for older browsers
   * Modern browsers handle loading="lazy" natively.
   * This is a lightweight fallback.
   * ───────────────────────────────────────────── */
  function initLazyImages() {
    if ('loading' in HTMLImageElement.prototype) return; // native support

    const lazyImages = document.querySelectorAll('img[loading="lazy"]');
    const imgObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const img = entry.target;
        if (img.dataset.src) img.src = img.dataset.src;
        imgObserver.unobserve(img);
      });
    });

    lazyImages.forEach((img) => imgObserver.observe(img));
  }

  initLazyImages();

})();
