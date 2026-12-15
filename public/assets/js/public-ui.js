(function () {
  'use strict';

  var menuButton = document.getElementById('nav-toggle');
  var menu = document.getElementById('main-navigation');

  if (menuButton && menu) {
    function closeMenu() {
      menu.classList.remove('is-open');
      menuButton.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
    }

    menuButton.addEventListener('click', function () {
      var open = menu.classList.toggle('is-open');
      menuButton.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('menu-open', open);
    });

    menu.querySelectorAll('a').forEach(function (anchor) {
      anchor.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1120) closeMenu();
    });
  }

  var search = document.getElementById('catalog-search');
  if (search) {
    search.addEventListener('input', function () {
      var query = search.value.trim().toLocaleLowerCase('id');
      var matches = 0;

      document.querySelectorAll('.catalog-item').forEach(function (card) {
        var content = (card.getAttribute('data-search') || '').toLocaleLowerCase('id');
        var shown = content.includes(query);
        card.hidden = !shown;
        if (shown) matches++;
      });

      var empty = document.getElementById('catalog-empty');
      if (empty) empty.hidden = matches !== 0;
    });
  }

  var display = document.querySelector('[data-currency-display]');
  var value = document.querySelector('[data-currency-value]');
  if (display && value) {
    var format = function (raw) {
      return raw.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    };

    function syncCurrency() {
      var digits = display.value.replace(/[^0-9]/g, '');
      digits = digits.replace(/^0+(?=\d)/, '').slice(0, 10);
      value.value = digits || '0';
      display.value = format(digits);
    }

    display.addEventListener('input', syncCurrency);
    var form = display.closest('form');
    if (form) form.addEventListener('submit', syncCurrency);
  }

  // Public-site reveal animation. Content stays visible if JS or IntersectionObserver is unavailable.
  function setupPublicMotion() {
    var motionPreference = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

    if ((motionPreference && motionPreference.matches) || !('IntersectionObserver' in window)) {
      return;
    }

    var selectors = [
      '.hero-copy',
      '.hero-visual',
      '.service-strip-inner > span',
      '.smart-intro-copy',
      '.smart-demo',
      '.section-heading',
      '.equipment-card',
      '.package-preview',
      '.package-detail',
      '.genset-visual',
      '.genset-panel > div:not(.genset-visual)',
      '.portfolio-item',
      '.about-layout > div',
      '.feature-three > div',
      '.gallery-photo',
      '.video-card',
      '.contact-tile',
      '.contact-banner',
      '.location-panel',
      '.partner-tile',
      '.prefooter-layout > div'
    ];

    var elements = Array.from(new Set(
      selectors.reduce(function (all, selector) {
        return all.concat(Array.from(document.querySelectorAll(selector)));
      }, [])
    ));

    if (!elements.length) return;

    // The CSS only hides elements after this class is applied; no-JS users see all content.
    document.documentElement.classList.add('jr-motion-enabled');

    elements.forEach(function (element, index) {
      element.setAttribute('data-motion-reveal', '');
      element.style.setProperty('--jr-motion-delay', Math.min((index % 4) * 75, 225) + 'ms');
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -36px 0px'
    });

    elements.forEach(function (element) {
      observer.observe(element);
    });
  }

  setupPublicMotion();
})();
