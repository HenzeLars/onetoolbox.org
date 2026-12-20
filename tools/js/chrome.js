/**
 * OneToolBox shared chrome: theme, languages, footer, brand helpers.
 * Language lives in the URL path for SEO:
 *   /json-formatter          → English (default)
 *   /de/json-formatter       → German
 *   /es/… /fr/… /el/… /zh/…
 * Switching language uses history.pushState + DOM updates (no full reload).
 * Pages may set window.OTB_PAGE = { loadTranslations, applyLabels, onReady, afterLanguage }
 */
(function (global) {
  'use strict';

  var LANGS = ['en', 'de', 'fr', 'es', 'el', 'zh'];
  var LANG_SET = { en: 1, de: 1, fr: 1, es: 1, el: 1, zh: 1 };
  var SITE_ORIGIN = 'https://onetoolbox.org';

  var currentTranslations = {};
  var currentLang = 'en';

  function getTranslations() {
    return currentTranslations;
  }

  function setTranslations(t) {
    currentTranslations = t || {};
  }

  function getLang() {
    return currentLang;
  }

  /** Parse /de/foo or /foo → { lang, path } where path is always absolute without lang prefix. */
  function parseLocationPath(pathname) {
    var raw = pathname || '/';
    try {
      raw = decodeURIComponent(raw);
    } catch (e) {}
    // normalize multiple slashes, keep leading /
    raw = raw.replace(/\/{2,}/g, '/');
    if (!raw.startsWith('/')) raw = '/' + raw;
    var parts = raw.split('/').filter(function (p) {
      return p.length > 0;
    });
    var lang = 'en';
    if (parts.length && LANG_SET[parts[0]] && parts[0] !== 'en') {
      lang = parts[0];
      parts = parts.slice(1);
    } else if (parts.length && parts[0] === 'en') {
      // treat as english; strip prefix for logical path
      parts = parts.slice(1);
    }
    var path = parts.length ? '/' + parts.join('/') : '/';
    // strip trailing slash except root
    if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
    // strip accidental .html
    if (path.endsWith('.html')) path = path.slice(0, -5) || '/';
    if (path === '/index') path = '/';
    return { lang: lang, path: path };
  }

  function pathFromLocation() {
    return parseLocationPath(location.pathname).path;
  }

  /**
   * Build a site path with optional language prefix.
   * path: '/' or '/json-formatter' or 'json-formatter'
   * lang: 'en' → no prefix; 'de' → /de/...
   */
  function localizePath(path, lang) {
    lang = lang || currentLang || 'en';
    var p = path || '/';
    if (!p.startsWith('/')) p = '/' + p;
    if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
    if (p === '/index.html' || p === '/index') p = '/';
    if (lang === 'en' || !LANG_SET[lang]) {
      return p === '' ? '/' : p;
    }
    if (p === '/') return '/' + lang;
    return '/' + lang + p;
  }

  function absoluteUrl(path, lang) {
    var loc = localizePath(path, lang);
    return SITE_ORIGIN + (loc === '/' ? '/' : loc);
  }

  function ensureMetaByProperty(property, content) {
    if (content == null || content === '') return;
    var el = document.querySelector('meta[property="' + property + '"]');
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute('property', property);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  }

  function ensureMetaByName(name, content) {
    if (content == null || content === '') return;
    var el = document.querySelector('meta[name="' + name + '"]');
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute('name', name);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  }

  function pageMetaDescription() {
    var m = document.querySelector('meta[name="description"]');
    return (m && m.getAttribute('content')) || '';
  }

  function pageTitleText() {
    var h1 = document.getElementById('page-title');
    if (h1 && h1.textContent.trim()) return h1.textContent.trim();
    var t = document.title || 'OneToolBox';
    return t.replace(/\s*[–—|-]\s*OneToolBox\s*$/i, '').trim() || t;
  }

  function injectJsonLd(lang, logicalPath, title, description) {
    var old = document.getElementById('otb-jsonld');
    if (old) old.remove();
    var isHome = !logicalPath || logicalPath === '/';
    var url = absoluteUrl(logicalPath, lang);
    var data;
    if (isHome) {
      data = {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'OneToolBox',
        url: absoluteUrl('/', 'en'),
        description: description || 'Free private browser tools. 100% client-side.',
        inLanguage: LANGS,
      };
    } else {
      data = {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: title || 'OneToolBox',
        url: url,
        description: description || '',
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'EUR'
        },
        isAccessibleForFree: true,
        inLanguage: lang
      };
    }
    var s = document.createElement('script');
    s.type = 'application/ld+json';
    s.id = 'otb-jsonld';
    s.textContent = JSON.stringify(data);
    document.head.appendChild(s);
  }

  /** Canonical, hreflang, Open Graph, Twitter Card, JSON-LD for the logical page path. */
  function updateSeoTags(lang, logicalPath) {
    lang = lang || currentLang || 'en';
    logicalPath = logicalPath || pathFromLocation();
    if (!logicalPath.startsWith('/')) logicalPath = '/' + logicalPath;

    var head = document.head;
    if (!head) return;

    var canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      head.appendChild(canonical);
    }
    var canonUrl = absoluteUrl(logicalPath, lang);
    canonical.href = canonUrl;

    document
      .querySelectorAll('link[rel="alternate"][hreflang]')
      .forEach(function (el) {
        el.remove();
      });

    LANGS.forEach(function (l) {
      var link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = l;
      link.href = absoluteUrl(logicalPath, l);
      head.appendChild(link);
    });
    var xdef = document.createElement('link');
    xdef.rel = 'alternate';
    xdef.hreflang = 'x-default';
    xdef.href = absoluteUrl(logicalPath, 'en');
    head.appendChild(xdef);

    var title = document.title || 'OneToolBox';
    var desc = pageMetaDescription();
    var ogTitle = pageTitleText();
    if (logicalPath !== '/') ogTitle = ogTitle + ' · OneToolBox';
    else ogTitle = 'OneToolBox';
    var image = SITE_ORIGIN + '/og-image.png';

    ensureMetaByProperty('og:type', logicalPath === '/' ? 'website' : 'website');
    ensureMetaByProperty('og:site_name', 'OneToolBox');
    ensureMetaByProperty('og:title', ogTitle);
    ensureMetaByProperty('og:description', desc);
    ensureMetaByProperty('og:url', canonUrl);
    ensureMetaByProperty('og:image', image);
    ensureMetaByProperty('og:image:width', '1200');
    ensureMetaByProperty('og:image:height', '630');
    ensureMetaByProperty('og:locale', lang === 'zh' ? 'zh_CN' : lang === 'en' ? 'en_US' : lang);

    ensureMetaByName('twitter:card', 'summary_large_image');
    ensureMetaByName('twitter:title', ogTitle);
    ensureMetaByName('twitter:description', desc);
    ensureMetaByName('twitter:image', image);

    injectJsonLd(lang, logicalPath, pageTitleText(), desc);
  }

  /**
   * After language change: update URL via pushState (no reload) and fix internal links.
   */
  function syncUrlToLanguage(lang, replace) {
    var logical = pathFromLocation();
    // If URL still has wrong prefix in the address bar, rebuild from parsed logical path
    var next = localizePath(logical, lang);
    var hash = location.hash || '';
    var url = next + hash;
    var cur = location.pathname + location.hash;
    if (cur !== url) {
      if (replace) history.replaceState({ lang: lang, path: logical }, '', url);
      else history.pushState({ lang: lang, path: logical }, '', url);
    }
    updateSeoTags(lang, logical);
    rewriteInternalLinks(lang);
  }

  /** Prefix same-origin navigational links with current language. */
  function rewriteInternalLinks(lang) {
    lang = lang || currentLang || 'en';
    document.querySelectorAll('a[href]').forEach(function (a) {
      if (a.hasAttribute('data-no-lang')) return;
      var href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:'))
        return;
      if (/^https?:\/\//i.test(href)) {
        try {
          var u = new URL(href, location.origin);
          if (u.origin !== location.origin) return;
          href = u.pathname + u.search + u.hash;
        } catch (e) {
          return;
        }
      }
      // only root-absolute paths
      if (!href.startsWith('/')) return;
      // skip static assets and meta files
      if (
        /\.(js|css|json|png|jpe?g|gif|ico|svg|webp|woff2?|xml|txt)(\?|$)/i.test(href) ||
        href.startsWith('/locales/') ||
        href.startsWith('/css/') ||
        href.startsWith('/js/') ||
        href === '/robots.txt' ||
        href === '/sitemap.xml' ||
        href === '/manifest.json' ||
        href === '/categories.json' ||
        href === '/favicon.ico' ||
        href === '/favicon.svg'
      ) {
        return;
      }

      var hash = '';
      var q = '';
      var pathOnly = href;
      var qi = pathOnly.indexOf('?');
      if (qi >= 0) {
        q = pathOnly.slice(qi);
        pathOnly = pathOnly.slice(0, qi);
      }
      var hi = pathOnly.indexOf('#');
      if (hi >= 0) {
        hash = pathOnly.slice(hi);
        pathOnly = pathOnly.slice(0, hi);
      }

      var parsed = parseLocationPath(pathOnly);
      var next = localizePath(parsed.path, lang) + q + hash;
      if (a.getAttribute('href') !== next) a.setAttribute('href', next);
    });
  }

  function applyTheme(theme) {
    var root = document.documentElement;
    root.classList.remove('dark', 'light');
    document.body.classList.remove('dark', 'light');
    if (theme === 'dark') {
      root.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      root.classList.add('light');
      document.body.classList.add('light');
    }
    localStorage.setItem('theme', theme);
    var btn =
      document.getElementById('theme-toggle') ||
      document.querySelector('.theme-btn');
    if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  function toggleTheme() {
    var dark =
      document.documentElement.classList.contains('dark') ||
      document.body.classList.contains('dark');
    applyTheme(dark ? 'light' : 'dark');
  }

  function initTheme() {
    var saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') applyTheme(saved);
    else {
      applyTheme(
        window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
      );
    }
  }

  async function loadLanguages() {
    var select = document.getElementById('lang-select');
    if (!select) return;
    try {
      var res = await fetch('/locales/languages.json');
      var languages = await res.json();
      select.innerHTML = '';
      languages.forEach(function (lang) {
        var option = document.createElement('option');
        option.value = lang.code;
        option.textContent = lang.flag + ' ' + lang.name;
        select.appendChild(option);
      });
    } catch (e) {
      select.innerHTML =
        '<option value="en">🇬🇧 English</option><option value="de">🇩🇪 Deutsch</option>';
    }
  }

  function updateFooter() {
    var t = currentTranslations || {};
    var foot = t.footer || '100% client-side • No tracking • No accounts';
    var imprint = t.imprint || t.title || 'Imprint & Contact';
    var privacy = t.privacy || 'Privacy Policy';
    var imprintHref = localizePath('/imprint', currentLang);
    var privacyHref = localizePath('/privacy', currentLang);
    var html =
      foot +
      ' • <a href="' +
      imprintHref +
      '" style="color: var(--text-muted);">' +
      imprint +
      '</a> • <a href="' +
      privacyHref +
      '" style="color: var(--text-muted);">' +
      privacy +
      '</a>';
    var line = document.getElementById('footer-line');
    if (line) line.innerHTML = html;
    else {
      var footer =
        document.getElementById('site-footer') ||
        document.querySelector('footer');
      if (footer) footer.innerHTML = html;
    }
    var back =
      document.getElementById('back-link') ||
      document.querySelector('a.back-link');
    if (back) {
      if (t.backToTools) back.textContent = t.backToTools;
      back.setAttribute('href', localizePath('/', currentLang));
    }
    // brand logo home
    document.querySelectorAll('a.logo[href]').forEach(function (a) {
      a.setAttribute('href', localizePath('/', currentLang));
    });
  }

  /** Fill optional #tool-faq from locale keys faq1q/faq1a …; inject FAQPage JSON-LD. */
  function fillToolFaq(tr) {
    var sec = document.getElementById('tool-faq');
    if (!sec) return;
    tr = tr || currentTranslations || {};
    var heading = document.getElementById('faq-heading');
    if (heading && tr.faqHeading) heading.textContent = tr.faqHeading;

    var items = [];
    for (var i = 1; i <= 6; i++) {
      var q = tr['faq' + i + 'q'];
      var a = tr['faq' + i + 'a'];
      if (q && a) items.push({ q: q, a: a });
    }
    if (!items.length) {
      sec.setAttribute('hidden', '');
      var oldFaq = document.getElementById('otb-jsonld-faq');
      if (oldFaq) oldFaq.remove();
      return;
    }
    sec.removeAttribute('hidden');

    var existing = sec.querySelectorAll('details.faq-item');
    if (existing.length) {
      existing.forEach(function (det, idx) {
        if (idx >= items.length) {
          det.setAttribute('hidden', '');
          return;
        }
        det.removeAttribute('hidden');
        var sum = det.querySelector('summary');
        var ans = det.querySelector('.faq-a');
        if (sum) sum.textContent = items[idx].q;
        if (ans) ans.textContent = items[idx].a;
      });
      for (var j = existing.length; j < items.length; j++) {
        var d = document.createElement('details');
        d.className = 'faq-item';
        var s = document.createElement('summary');
        s.textContent = items[j].q;
        var para = document.createElement('p');
        para.className = 'faq-a';
        para.textContent = items[j].a;
        d.appendChild(s);
        d.appendChild(para);
        sec.appendChild(d);
      }
    } else {
      Array.from(sec.children).forEach(function (ch) {
        if (ch.id !== 'faq-heading') ch.remove();
      });
      items.forEach(function (it) {
        var d2 = document.createElement('details');
        d2.className = 'faq-item';
        var s2 = document.createElement('summary');
        s2.textContent = it.q;
        var p2 = document.createElement('p');
        p2.className = 'faq-a';
        p2.textContent = it.a;
        d2.appendChild(s2);
        d2.appendChild(p2);
        sec.appendChild(d2);
      });
    }

    var old = document.getElementById('otb-jsonld-faq');
    if (old) old.remove();
    var ld = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: items.map(function (it) {
        return {
          '@type': 'Question',
          name: it.q,
          acceptedAnswer: { '@type': 'Answer', text: it.a },
        };
      }),
    };
    var script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'otb-jsonld-faq';
    script.textContent = JSON.stringify(ld);
    document.head.appendChild(script);
  }


  function fillRelatedTools(t) {
    t = t || currentTranslations || {};
    var h = document.getElementById('related-heading');
    if (h && t.relatedTools) h.textContent = t.relatedTools;
    // Optional: relabel links from manifest titles when available
    var nav = document.getElementById('related-tools');
    if (!nav || !global.OTB_MANIFEST_TITLES) return;
    var lang = currentLang || 'en';
    nav.querySelectorAll('a[data-related-slug]').forEach(function (a) {
      var slug = a.getAttribute('data-related-slug');
      var titles = global.OTB_MANIFEST_TITLES[slug];
      if (!titles) return;
      var label = titles[lang] || titles.en;
      if (label) a.textContent = label;
    });
  }

  function fillToolAbout(t) {
    var sec = document.getElementById('tool-about');
    if (!sec) return;
    t = t || currentTranslations || {};

    function set(id, val) {
      var el = document.getElementById(id);
      if (!el) return;
      if (val != null && String(val).length) {
        el.textContent = val;
        el.removeAttribute('hidden');
      }
    }

    var heading = t.aboutHeading || '';
    var intro = t.aboutIntro || t.description || '';
    var featuresTitle = t.aboutFeaturesTitle || '';
    var privacy = t.aboutPrivacy || '';

    set('about-heading', heading);
    set('about-intro', intro);
    set('about-features-title', featuresTitle);
    set('about-privacy', privacy);

    var ul = document.getElementById('about-features');
    if (ul) {
      var items = [];
      for (var i = 1; i <= 8; i++) {
        var text = t['aboutFeature' + i];
        if (text) items.push(text);
      }
      if (items.length) {
        ul.innerHTML = items.map(function () {
          return '<li></li>';
        }).join('');
        Array.from(ul.children).forEach(function (li, idx) {
          li.textContent = items[idx];
        });
        ul.removeAttribute('hidden');
      }
      var ft = document.getElementById('about-features-title');
      if (ft) {
        if (items.length && featuresTitle) ft.removeAttribute('hidden');
        else if (!items.length) ft.setAttribute('hidden', '');
      }
    }

    if (t.metaDescription) {
      var meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', t.metaDescription);
    }

    var has = !!(intro || t.aboutFeature1 || heading || privacy);
    if (has) sec.removeAttribute('hidden');
    else sec.setAttribute('hidden', '');
  }

  function categoryLabel(t, id) {
    var key = 'category_' + id;
    if (t && t[key]) return t[key];
    if (id === 'text') return (t && t.category_text) || 'Text tools';
    if (id === 'generators') return (t && t.category_generators) || 'Generators';
    if (id === 'devtools') return (t && t.category_devtools) || 'Developer tools';
    if (id === 'calculators') return (t && t.category_calculators) || 'Calculators';
    if (id === 'games') return (t && t.category_games) || 'Games & fun';
    return (t && t.category_other) || id;
  }

  function isHomePath() {
    return pathFromLocation() === '/';
  }

  var categoriesCache = null;

  async function loadCategories() {
    if (categoriesCache) return categoriesCache;
    try {
      var res = await fetch('/categories.json', { cache: 'no-store' });
      var data = await res.json();
      categoriesCache = Array.isArray(data)
        ? data.slice().sort(function (a, b) {
            return (a.order || 0) - (b.order || 0);
          })
        : [];
    } catch (e) {
      categoriesCache = [
        { id: 'text', order: 1 },
        { id: 'generators', order: 2 },
        { id: 'devtools', order: 3 },
        { id: 'calculators', order: 4 },
      ];
    }
    return categoriesCache;
  }

  async function renderCategoryNav() {
    var header = document.querySelector('.site-header');
    if (!header) return;

    var nav = document.getElementById('category-nav');
    if (!nav) {
      nav = document.createElement('nav');
      nav.id = 'category-nav';
      nav.className = 'category-nav';
      var right = header.querySelector('.header-right');
      if (right) header.insertBefore(nav, right);
      else header.appendChild(nav);
    }

    var t = currentTranslations || {};
    nav.setAttribute(
      'aria-label',
      t.categoryNav || t.navCategories || 'Categories'
    );

    var cats = await loadCategories();
    var home = isHomePath();
    var homeHref = localizePath('/', currentLang);

    var existing = nav.querySelectorAll('a[data-category]');
    if (existing.length) {
      existing.forEach(function (a) {
        var id = a.getAttribute('data-category');
        a.textContent = categoryLabel(t, id);
        a.href = home
          ? '#category-' + id
          : homeHref + (homeHref.indexOf('#') >= 0 ? '' : '') + '#category-' + id;
        // When not on home, go to localized home + hash
        if (!home) a.href = homeHref + '#category-' + id;
      });
    } else {
      var parts = [];
      cats.forEach(function (cat, i) {
        if (i) parts.push('<span class="cat-sep" aria-hidden="true">·</span>');
        var label = categoryLabel(t, cat.id);
        var href = home
          ? '#category-' + cat.id
          : homeHref + '#category-' + cat.id;
        parts.push(
          '<a href="' +
            href +
            '" data-category="' +
            cat.id +
            '">' +
            label +
            '</a>'
        );
      });
      nav.innerHTML = parts.join('');
    }

    if (home) {
      nav.querySelectorAll('a[data-category]').forEach(function (a) {
        if (a.dataset.clsBound) return;
        a.dataset.clsBound = '1';
        a.addEventListener('click', function (e) {
          var id = a.getAttribute('data-category');
          var target = document.getElementById('category-' + id);
          if (!target) return;
          e.preventDefault();
          history.pushState(null, '', '#category-' + id);
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          setActiveCategoryNav(id);
        });
      });
    }

    var m = (location.hash || '').match(/^#category-([\w-]+)/);
    if (m) setActiveCategoryNav(m[1]);
  }

  function setActiveCategoryNav(id) {
    var nav = document.getElementById('category-nav');
    if (!nav) return;
    nav.querySelectorAll('a[data-category]').forEach(function (a) {
      a.classList.toggle(
        'is-active',
        a.getAttribute('data-category') === id
      );
    });
  }

  function scrollToCategoryHash() {
    var hash = location.hash || '';
    var m = hash.match(/^#category-([\w-]+)/);
    if (!m) return false;
    var el = document.getElementById('category-' + m[1]);
    if (!el) return false;
    requestAnimationFrame(function () {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveCategoryNav(m[1]);
    });
    return true;
  }

  function showToast(msg) {
    var el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      el.classList.remove('show');
    }, 1600);
  }

  async function loadCommon(lang) {
    var res = await fetch('/locales/' + lang + '/common.json');
    if (!res.ok) throw new Error('common ' + lang);
    return res.json();
  }

  async function loadLocaleJson(lang, file) {
    var res = await fetch('/locales/' + lang + '/' + file);
    if (!res.ok) throw new Error(file + ' ' + lang + ' ' + res.status);
    return res.json();
  }

  /**
   * @param {string} lang
   * @param {{skipUrl?: boolean, replaceUrl?: boolean}} [opts]
   */
  async function setLanguage(lang, opts) {
    opts = opts || {};
    if (!LANG_SET[lang]) lang = 'en';
    currentLang = lang;
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;

    var select = document.getElementById('lang-select');
    if (select && select.value !== lang) select.value = lang;

    var page = global.OTB_PAGE || {};
    try {
      if (typeof page.loadTranslations === 'function') {
        currentTranslations = await page.loadTranslations(lang);
      } else {
        currentTranslations = await loadCommon(lang);
      }
    } catch (e) {
      console.warn('loadTranslations failed', e);
      try {
        currentTranslations = await loadCommon('en');
      } catch (e2) {
        currentTranslations = {};
      }
    }
    try {
      if (typeof page.applyLabels === 'function') {
        page.applyLabels(currentTranslations);
      }
    } catch (e) {
      console.warn('applyLabels failed', e);
    }
    try {
      fillToolAbout(currentTranslations);
      fillRelatedTools(currentTranslations);
    } catch (e) {
      console.warn('fillToolAbout/related failed', e);
    }
    try {
      fillToolFaq(currentTranslations);
    } catch (e) {
      console.warn('fillToolFaq failed', e);
    }
    updateFooter();
    await renderCategoryNav();

    if (!opts.skipUrl) {
      syncUrlToLanguage(lang, !!opts.replaceUrl);
    } else {
      updateSeoTags(lang, pathFromLocation());
      rewriteInternalLinks(lang);
    }

    if (typeof page.afterLanguage === 'function') {
      await page.afterLanguage(currentTranslations);
    }
  }

  async function initLanguage() {
    await loadLanguages();
    var select = document.getElementById('lang-select');
    var parsed = parseLocationPath(location.pathname);
    var lang = parsed.lang;

    // Legacy ?lang=de support → will pushState to /de/...
    try {
      var sp = new URLSearchParams(location.search || '');
      var qLang = sp.get('lang');
      if (qLang && LANG_SET[qLang]) lang = qLang;
    } catch (e) {}

    // If URL has no lang prefix, prefer saved / browser for first paint of unprefixed URLs only when path is "generic"?
    // SEO: unprefixed URL = English content for crawlers. Humans may still have localStorage.
    // Compromise: URL prefix always wins. Bare URL → English for bots; if user has localStorage and lands on bare URL without explicit choice, keep EN on bare (SEO), don't force-redirect.
    // Only auto-prefix when user *changes* the select.
    if (parsed.lang === 'en' && !location.pathname.match(/^\/(de|fr|es|el|zh)(\/|$)/)) {
      // Stay on bare English URL; still allow localStorage to set UI language WITHOUT changing URL on first load?
      // That would re-break SEO (Google sees EN HTML defaults + maybe DE after JS).
      // Correct approach: bare URL = English always for content. Ignore localStorage when URL is unprefixed.
      lang = 'en';
    }

    if (!lang || !LANG_SET[lang]) lang = 'en';
    if (select) select.value = lang;

    // replaceUrl on first load so we don't create history noise; strip ?lang=
    var needStripQuery = false;
    try {
      needStripQuery = new URLSearchParams(location.search || '').has('lang');
    } catch (e) {}

    await setLanguage(lang, {
      replaceUrl: true,
      // if ?lang=de on bare path, setLanguage will push /de/...
    });

    if (needStripQuery) {
      // ensure query removed
      syncUrlToLanguage(lang, true);
    }
  }


  function injectUmami() {
    try {
      var id = global.OTB_UMAMI_WEBSITE_ID;
      if (!id || typeof id !== 'string' || !id.trim()) return;
      if (document.getElementById('otb-umami')) return;
      var src =
        global.OTB_UMAMI_SCRIPT_URL ||
        'https://visitors.onetoolbox.org/script.js';
      var host =
        global.OTB_UMAMI_HOST_URL ||
        'https://visitors.onetoolbox.org';
      var s = document.createElement('script');
      s.id = 'otb-umami';
      s.async = true;
      s.defer = true;
      s.src = src;
      s.setAttribute('data-website-id', id.trim());
      // Required when the site origin differs from the Umami host
      s.setAttribute('data-host-url', host);
      s.setAttribute('data-auto-track', 'true');
      // Apex + www count as the same OneToolBox website in Umami
      s.setAttribute('data-domains', 'onetoolbox.org,www.onetoolbox.org');
      document.head.appendChild(s);
    } catch (e) {
      console.warn('Umami inject failed', e);
    }
  }


  async function boot() {
    initTheme();
    await initLanguage();
    var page = global.OTB_PAGE || {};
    if (typeof page.onReady === 'function') {
      await page.onReady(currentTranslations);
    }
    rewriteInternalLinks(currentLang);
    updateSeoTags(currentLang, pathFromLocation());
    // Load optional website id config, then tracker
    (function () {
      var c = document.createElement('script');
      c.src = '/js/umami-site.js?v=2';
      c.onload = function () { injectUmami(); };
      c.onerror = function () {};
      document.head.appendChild(c);
    })();

    fetch('/manifest.json', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (list) {
        var map = {};
        (list || []).forEach(function (item) {
          if (!item || !item.slug) return;
          map[item.slug] = {
            en: item.title_en || item.slug,
            de: item.title_de || item.title_en,
            fr: item.title_fr || item.title_en,
            es: item.title_es || item.title_en,
            el: item.title_el || item.title_en,
            zh: item.title_zh || item.title_en
          };
        });
        global.OTB_MANIFEST_TITLES = map;
        fillRelatedTools(currentTranslations);
      })
      .catch(function () {});

    scrollToCategoryHash();
    window.addEventListener('hashchange', function () {
      scrollToCategoryHash();
    });
    window.addEventListener('popstate', function () {
      var p = parseLocationPath(location.pathname);
      if (p.lang !== currentLang) {
        setLanguage(p.lang, { skipUrl: true, replaceUrl: true });
      }
    });
  }

  global.applyTheme = applyTheme;
  global.toggleTheme = toggleTheme;
  global.initTheme = initTheme;
  global.setLanguage = setLanguage;
  global.updateFooter = updateFooter;
  global.showToast = showToast;
  global.loadLanguages = loadLanguages;

  global.OTB = {
    applyTheme: applyTheme,
    toggleTheme: toggleTheme,
    initTheme: initTheme,
    setLanguage: setLanguage,
    updateFooter: updateFooter,
    showToast: showToast,
    loadLanguages: loadLanguages,
    loadCommon: loadCommon,
    loadLocaleJson: loadLocaleJson,
    getTranslations: getTranslations,
    setTranslations: setTranslations,
    boot: boot,
    categoryLabel: categoryLabel,
    renderCategoryNav: renderCategoryNav,
    scrollToCategoryHash: scrollToCategoryHash,
    setActiveCategoryNav: setActiveCategoryNav,
    loadCategories: loadCategories,
    fillToolAbout: fillToolAbout,
    fillRelatedTools: fillRelatedTools,
    fillToolFaq: fillToolFaq,
    parseLocationPath: parseLocationPath,
    localizePath: localizePath,
    pathFromLocation: pathFromLocation,
    getLang: getLang,
    updateSeoTags: updateSeoTags,
    rewriteInternalLinks: rewriteInternalLinks,
    LANGS: LANGS,
  };
  global.fillToolAbout = fillToolAbout;
  global.fillToolFaq = fillToolFaq;
  global.loadLocaleJson = loadLocaleJson;
  global.OTB_categoryLabel = categoryLabel;
  global.OTB_scrollToCategoryHash = scrollToCategoryHash;
  global.OTB_renderCategoryNav = renderCategoryNav;
  global.OTB_setActiveCategoryNav = setActiveCategoryNav;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      if (!global.OTB_MANUAL_BOOT) boot();
    });
  } else if (!global.OTB_MANUAL_BOOT) {
    boot();
  }
})(window);
