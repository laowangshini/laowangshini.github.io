(function () {
  'use strict';

  var STORAGE_KEY = 'wyb-homepage-lang';
  var toggle = document.getElementById('lang-toggle');
  var translatable = document.querySelectorAll('[data-en][data-zh]');

  function applyLanguage(lang) {
    var isZh = lang === 'zh';
    translatable.forEach(function (el) {
      var value = isZh ? el.getAttribute('data-zh') : el.getAttribute('data-en');
      if (value !== null) {
        el.innerHTML = value;
      }
    });
    document.documentElement.lang = isZh ? 'zh-CN' : 'en';
    document.title = isZh ? '王钰博 · 个人主页' : 'Wang Yubo · Personal Homepage';
    if (toggle) {
      toggle.textContent = isZh ? 'EN' : '中文';
      toggle.setAttribute('aria-label', isZh ? 'Switch to English' : '切换到中文');
    }
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      /* ignore storage failures */
    }
  }

  var saved = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch (e) {
    saved = null;
  }

  var queryLanguage = null;
  try {
    queryLanguage = new URLSearchParams(window.location.search).get('lang');
  } catch (e) {
    queryLanguage = null;
  }

  var initialLanguage = queryLanguage === 'zh' || queryLanguage === 'en'
    ? queryLanguage
    : (saved === 'zh' || saved === 'en'
      ? saved
      : (navigator.language && navigator.language.toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'));

  if (saved) {
    applyLanguage(initialLanguage);
  } else {
    // Keep HTML's English content as the default, but sync the button/title state.
    if (toggle) {
      toggle.textContent = initialLanguage === 'zh' ? 'EN' : '中文';
    }
    if (initialLanguage === 'zh') {
      applyLanguage('zh');
    }
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      var current = document.documentElement.lang === 'zh-CN' ? 'zh' : 'en';
      applyLanguage(current === 'zh' ? 'en' : 'zh');
    });
  }

  // Active navigation link based on visible section.
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute('href').slice(1);
      var section = document.getElementById(id);
      return section ? { link: link, section: section } : null;
    })
    .filter(Boolean);

  function setActive(link) {
    navLinks.forEach(function (item) {
      item.classList.toggle('is-active', item === link);
    });
  }

  function updateActiveOnScroll() {
    if (!sections.length) {
      return;
    }
    var threshold = window.scrollY + 130;
    var current = sections[0].link;
    sections.forEach(function (item) {
      if (item.section.getBoundingClientRect().top + window.scrollY <= threshold) {
        current = item.link;
      }
    });
    setActive(current);
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        updateActiveOnScroll();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', updateActiveOnScroll);
  updateActiveOnScroll();

  // Clicking a nav link should mark it active immediately.
  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      setActive(link);
    });
  });
})();
