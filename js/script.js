/* ==========================================================================
   Mahmoud Abdelbade Portfolio — Vanilla JavaScript
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Theme Toggle (Dark Mode Default + LocalStorage Persistence)
     ------------------------------------------------------------------------ */
  function initThemeToggle() {
    const root = document.documentElement;
    const toggleBtn = document.getElementById('theme-toggle');
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');

    if (!toggleBtn) return;

    function syncThemeUI(theme) {
      const isLight = theme === 'light';
      root.setAttribute('data-theme', theme);
      toggleBtn.setAttribute('aria-pressed', String(isLight));
      toggleBtn.setAttribute(
        'aria-label',
        isLight ? 'Switch to dark mode' : 'Switch to light mode'
      );
      if (themeColorMeta) {
        themeColorMeta.setAttribute('content', isLight ? '#f8fafc' : '#060913');
      }
    }

    const currentTheme = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    syncThemeUI(currentTheme);

    toggleBtn.addEventListener('click', function () {
      const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      syncThemeUI(nextTheme);
      try {
        localStorage.setItem('portfolio-theme', nextTheme);
      } catch (err) {
        /* Ignore storage restrictions */
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    const menuToggle = document.getElementById('menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');

    if (!menuToggle || !mobileNav) return;

    function setMenuOpen(isOpen) {
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute(
        'aria-label',
        isOpen ? 'Close navigation menu' : 'Open navigation menu'
      );

      if (isOpen) {
        mobileNav.hidden = false;
        requestAnimationFrame(function () {
          mobileNav.classList.add('is-open');
        });
      } else {
        mobileNav.classList.remove('is-open');
        window.setTimeout(function () {
          if (!mobileNav.classList.contains('is-open')) {
            mobileNav.hidden = true;
          }
        }, 180);
      }
    }

    menuToggle.addEventListener('click', function () {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isExpanded);
    });

    mobileLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 900 && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Header Scroll Shadow & Active Section Link Highlighting
     ------------------------------------------------------------------------ */
  function initScrollSpy() {
    const header = document.getElementById('site-header');
    const sections = document.querySelectorAll('main section[id]');
    const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');

    function updateHeaderState() {
      if (!header) return;
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    }

    updateHeaderState();
    window.addEventListener('scroll', updateHeaderState, { passive: true });

    if (!sections.length || !navLinks.length) return;

    function setActiveLink(activeId) {
      navLinks.forEach(function (link) {
        const href = link.getAttribute('href');
        const matches = href === '#' + activeId;
        link.classList.toggle('is-active', matches);
      });
    }

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              setActiveLink(entry.target.id);
            }
          });
        },
        {
          rootMargin: '-35% 0px -55% 0px',
          threshold: 0
        }
      );

      sections.forEach(function (section) {
        observer.observe(section);
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. Dynamic Hero Typing Animation
     ------------------------------------------------------------------------ */
  function initTypingAnimation() {
    const target = document.getElementById('typed-role');
    if (!target) return;

    const roles = [
      'Aspiring AI Engineer',
      'Computer Science Student',
      'Python Developer',
      'Technology Enthusiast'
    ];

    if (prefersReducedMotion) {
      target.textContent = roles[0];
      return;
    }

    let roleIndex = 0;
    let charIndex = roles[0].length;
    let isDeleting = true;

    const TYPE_SPEED = 68;
    const DELETE_SPEED = 38;
    const PAUSE_FULL = 1900;
    const PAUSE_EMPTY = 360;

    function step() {
      const currentWord = roles[roleIndex];

      if (isDeleting) {
        charIndex -= 1;
        target.textContent = currentWord.slice(0, charIndex);

        if (charIndex <= 0) {
          isDeleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          window.setTimeout(step, PAUSE_EMPTY);
          return;
        }
        window.setTimeout(step, DELETE_SPEED);
      } else {
        charIndex += 1;
        target.textContent = currentWord.slice(0, charIndex);

        if (charIndex >= currentWord.length) {
          isDeleting = true;
          window.setTimeout(step, PAUSE_FULL);
          return;
        }
        window.setTimeout(step, TYPE_SPEED);
      }
    }

    window.setTimeout(step, PAUSE_FULL);
  }

  /* ------------------------------------------------------------------------
     5. Scroll Reveal Animations (IntersectionObserver)
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const revealEls = document.querySelectorAll('.reveal');
    if (!revealEls.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.getAttribute('data-delay')) || 0;
          entry.target.style.transitionDelay = delay + 'ms';
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     6. Project Category Filtering
     ------------------------------------------------------------------------ */
  function initProjectFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    if (!filterButtons.length || !projectCards.length) return;

    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const selected = btn.getAttribute('data-filter');

        filterButtons.forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });

        projectCards.forEach(function (card) {
          const category = card.getAttribute('data-category');
          const shouldShow = selected === 'all' || category === selected;
          card.classList.toggle('is-hidden', !shouldShow);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Placeholder Link Notification Toast
     ------------------------------------------------------------------------ */
  function initPlaceholderToasts() {
    const triggers = document.querySelectorAll('.placeholder-trigger');
    const toast = document.getElementById('toast');
    if (!triggers.length || !toast) return;

    let hideTimer = null;

    function showToast(message) {
      toast.textContent = message;
      toast.hidden = false;

      if (hideTimer) {
        window.clearTimeout(hideTimer);
      }

      hideTimer = window.setTimeout(function () {
        toast.hidden = true;
      }, 3600);
    }

    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        const label = trigger.getAttribute('data-placeholder-label') || 'URL';
        showToast('Placeholder: Add your actual ' + label + ' in index.html when ready.');
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. Contact Form Validation & Frontend-Only Notice
     ------------------------------------------------------------------------ */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    const feedback = document.getElementById('form-feedback');
    if (!form || !feedback) return;

    function showFeedback(type, message) {
      feedback.className = 'form-feedback ' + (type === 'success' ? 'is-success' : 'is-error');
      feedback.textContent = message;
      feedback.hidden = false;
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      const name = form.elements.name.value.trim();
      const email = form.elements.email.value.trim();
      const subject = form.elements.subject.value.trim();
      const message = form.elements.message.value.trim();

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!name || !email || !subject || !message) {
        showFeedback('error', 'Please complete all fields before submitting.');
        return;
      }

      if (!emailPattern.test(email)) {
        showFeedback('error', 'Please enter a valid email address.');
        return;
      }

      showFeedback(
        'success',
        'Thank you, ' +
          name +
          '! Your message passed validation. Connect a backend or email service (such as Formspree or EmailJS) to enable live delivery.'
      );
      form.reset();
    });
  }

  /* ------------------------------------------------------------------------
     9. Back to Top Button
     ------------------------------------------------------------------------ */
  function initBackToTop() {
    const backToTopBtn = document.getElementById('back-to-top');
    if (!backToTopBtn) return;

    backToTopBtn.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  /* ------------------------------------------------------------------------
     Initialize All Modules
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    initThemeToggle();
    initMobileMenu();
    initScrollSpy();
    initTypingAnimation();
    initScrollReveal();
    initProjectFilters();
    initPlaceholderToasts();
    initContactForm();
    initBackToTop();
  });
})();
