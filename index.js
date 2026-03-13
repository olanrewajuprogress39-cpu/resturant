/**
 * ÀDÙN KITCHEN — script.js
 * Handles: Navigation, Scroll Animations, Menu Filter, Form, Back-to-Top
 * Author: Senior Frontend Developer
 */

/* ============================================================
   1. INITIALISATION — Wait for DOM & Lucide icons to be ready
============================================================ */
document.addEventListener('DOMContentLoaded', () => {

  // Initialise Lucide icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // Run all modules
  initStickyNav();
  initMobileMenu();
  initScrollReveal();
  initMenuFilter();
  initReservationForm();
  initBackToTop();
  initSmoothScroll();
  setCurrentYear();
  setMinReservationDate();

});


/* ============================================================
   2. STICKY NAVIGATION
   Adds `.is-scrolled` class to header after scrolling 60px
============================================================ */
function initStickyNav() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const threshold = 60;

  const onScroll = () => {
    if (window.scrollY > threshold) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // Run on load in case page is already scrolled
}


/* ============================================================
   3. MOBILE HAMBURGER MENU
   Toggles the nav drawer and background overlay on mobile
============================================================ */
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('nav-links');
  const overlay   = document.getElementById('nav-overlay');

  if (!hamburger || !navLinks || !overlay) return;

  const openMenu = () => {
    hamburger.classList.add('is-open');
    navLinks.classList.add('is-open');
    overlay.classList.add('is-visible');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden'; // prevent background scroll
  };

  const closeMenu = () => {
    hamburger.classList.remove('is-open');
    navLinks.classList.remove('is-open');
    overlay.classList.remove('is-visible');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.contains('is-open');
    isOpen ? closeMenu() : openMenu();
  });

  // Close menu when clicking the overlay
  overlay.addEventListener('click', closeMenu);

  // Close menu when a nav link is clicked
  navLinks.querySelectorAll('.nav__link, .btn--nav').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close menu on ESC key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && hamburger.classList.contains('is-open')) {
      closeMenu();
    }
  });
}


/* ============================================================
   4. SCROLL REVEAL ANIMATION
   Uses IntersectionObserver to add `.is-visible` when elements
   enter the viewport. Triggers staggered animations via CSS.
============================================================ */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -60px 0px', // Trigger a bit before element is fully visible
    threshold: 0.1,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target); // Fire once only
      }
    });
  }, observerOptions);

  elements.forEach(el => observer.observe(el));
}


/* ============================================================
   5. MENU FILTER TABS
   Filters menu cards by data-category attribute
============================================================ */
function initMenuFilter() {
  const tabs     = document.querySelectorAll('.menu__tab');
  const cards    = document.querySelectorAll('.menu-card');

  if (!tabs.length || !cards.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;

      // Update active tab
      tabs.forEach(t => {
        t.classList.remove('menu__tab--active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('menu__tab--active');
      tab.setAttribute('aria-selected', 'true');

      // Show / hide cards with smooth transition
      cards.forEach(card => {
        const category = card.dataset.category;
        const shouldShow = filter === 'all' || category === filter;

        if (shouldShow) {
          card.classList.remove('is-hidden');
          // Re-trigger reveal animation for visible cards
          setTimeout(() => card.classList.add('is-visible'), 10);
        } else {
          card.classList.add('is-hidden');
        }
      });
    });
  });
}


/* ============================================================
   6. RESERVATION FORM
   Validates fields and shows a success message on submit.
   Replace the submit handler with a real fetch/API call.
============================================================ */
function initReservationForm() {
  const form       = document.getElementById('reservation-form');
  const success    = document.getElementById('form-success');

  if (!form) return;

  // Field-level validation helpers
  const validators = {
    name:    val => val.trim().length >= 2,
    phone:   val => /^[\d\s\+\-\(\)]{7,20}$/.test(val.trim()),
    email:   val => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()),
    guests:  val => val !== '',
    date:    val => val !== '',
    time:    val => val !== '',
  };

  const showError = (input) => {
    input.classList.add('has-error');
  };

  const clearError = (input) => {
    input.classList.remove('has-error');
  };

  // Real-time validation on blur
  form.querySelectorAll('.form__input').forEach(input => {
    input.addEventListener('blur', () => {
      const name = input.name;
      if (validators[name] && !validators[name](input.value)) {
        showError(input);
      } else {
        clearError(input);
      }
    });

    input.addEventListener('input', () => {
      clearError(input); // Clear error as user types
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let isValid = true;

    // Validate required fields
    ['name', 'phone', 'email', 'guests', 'date', 'time'].forEach(fieldName => {
      const input = form.querySelector(`[name="${fieldName}"]`);
      if (!input) return;

      if (!validators[fieldName] || !validators[fieldName](input.value)) {
        showError(input);
        isValid = false;
      } else {
        clearError(input);
      }
    });

    if (!isValid) {
      // Scroll to the first error
      const firstError = form.querySelector('.has-error');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstError.focus();
      }
      return;
    }

    // ---- SUCCESS ----
    // In production, replace this block with your actual API call:
    //
    // const formData = new FormData(form);
    // fetch('/api/reservation', {
    //   method: 'POST',
    //   body: formData,
    // })
    // .then(res => res.json())
    // .then(data => showSuccess())
    // .catch(err => console.error(err));

    showSuccess();
  });

  function showSuccess() {
    form.hidden = true;
    success.hidden = false;
    success.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Re-initialise lucide icons inside the success block
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  }
}


/* ============================================================
   7. BACK TO TOP BUTTON
   Shows after scrolling 400px; scrolls smoothly to top on click
============================================================ */
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  const threshold = 400;

  window.addEventListener('scroll', () => {
    if (window.scrollY > threshold) {
      btn.classList.add('is-visible');
    } else {
      btn.classList.remove('is-visible');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}


/* ============================================================
   8. SMOOTH SCROLL for anchor links
   Handles hash links that CSS `scroll-behavior: smooth` may miss
   (particularly for nav offset with sticky header)
============================================================ */
function initSmoothScroll() {
  const header = document.getElementById('site-header');

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const headerHeight = header ? header.offsetHeight : 0;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - headerHeight - 16;

      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    });
  });
}


/* ============================================================
   9. ACTIVE NAV LINK HIGHLIGHT
   Highlights the nav link corresponding to the current section
============================================================ */
(function initActiveNavHighlight() {
  const sections  = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav__link');

  if (!sections.length || !navLinks.length) return;

  const headerHeight = 80; // approximate nav height

  window.addEventListener('scroll', () => {
    let currentSection = '';

    sections.forEach(section => {
      const sectionTop = section.offsetTop - headerHeight - 50;
      if (window.scrollY >= sectionTop) {
        currentSection = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('nav__link--active');
      if (link.getAttribute('href') === `#${currentSection}`) {
        link.classList.add('nav__link--active');
      }
    });
  }, { passive: true });
})();


/* ============================================================
   10. SET CURRENT YEAR in footer copyright
============================================================ */
function setCurrentYear() {
  const el = document.getElementById('current-year');
  if (el) el.textContent = new Date().getFullYear();
}


/* ============================================================
   11. SET MIN DATE on reservation date input
   Prevents booking in the past
============================================================ */
function setMinReservationDate() {
  const dateInput = document.getElementById('res-date');
  if (!dateInput) return;

  const today = new Date();
  // Set min to tomorrow
  today.setDate(today.getDate() + 1);
  const yyyy = today.getFullYear();
  const mm   = String(today.getMonth() + 1).padStart(2, '0');
  const dd   = String(today.getDate()).padStart(2, '0');
  dateInput.min = `${yyyy}-${mm}-${dd}`;
}


/* ============================================================
   12. PARALLAX HERO (subtle, CSS performance-friendly)
   Moves hero background at reduced speed on scroll
============================================================ */
(function initHeroParallax() {
  const heroImg = document.querySelector('.hero__img');
  if (!heroImg) return;

  // Only run on devices that likely have enough power
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        if (scrollY < window.innerHeight) {
          // Move background at 30% of scroll speed
          heroImg.style.transform = `scale(1.05) translateY(${scrollY * 0.3}px)`;
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();
