
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = false; /* animaciones siempre activas */

  function pageIn() { document.body.classList.add('is-loaded'); }
  if (document.readyState === 'complete') pageIn(); else window.addEventListener('load', pageIn);
  setTimeout(pageIn, 1200);
  window.addEventListener('pageshow', function (e) { if (e.persisted) { document.body.classList.remove('is-leaving'); pageIn(); } });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || reduce) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('data-no-pt')) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || href.indexOf('mailto:') === 0 || href.indexOf('tel:') === 0) return;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.hash) return;
    e.preventDefault();
    document.body.classList.add('is-leaving');
    setTimeout(function () { location.href = url.href; }, 520);
  });

  var hdr = $('.hdr');
  var ann = $('.ann');
  if (ann) document.documentElement.style.setProperty('--ann', ann.offsetHeight + 'px');
  var lastY = 0;
  function onScrollHdr() {
    var y = window.scrollY;
    if (!hdr) return;
    hdr.classList.toggle('is-solid', y > 40);
    hdr.classList.toggle('is-hidden', y > 400 && y > lastY && !document.body.classList.contains('menu-open'));
    var dh = document.documentElement.scrollHeight - window.innerHeight;
    hdr.style.setProperty('--p', dh > 0 ? Math.min(1, Math.max(0, y / dh)).toFixed(4) : 0);
    lastY = y;
  }

  var drawer = $('.drawer');
  $$('[data-menu-open]').forEach(function (b) {
    b.addEventListener('click', function () { if (!drawer) return; drawer.classList.add('is-open'); document.body.classList.add('menu-open'); b.setAttribute('aria-expanded', 'true'); });
  });
  $$('[data-menu-close]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!drawer) return; drawer.classList.remove('is-open'); document.body.classList.remove('menu-open');
      $$('[data-menu-open]').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); });
    });
  });

  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }) : null;
  $$('[data-reveal], .split-lines').forEach(function (el) { if (io) io.observe(el); else el.classList.add('is-in'); });
  $$('[data-stagger]').forEach(function (wrap) {
    var step = parseFloat(wrap.getAttribute('data-stagger')) || 0.08;
    $$('[data-reveal]', wrap).forEach(function (el, i) { el.style.setProperty('--d', (i * step).toFixed(2) + 's'); });
  });
  $$('.split-lines').forEach(function (el) {
    $$('.ln > span', el).forEach(function (s, i) { s.style.setProperty('--d', (i * 0.12).toFixed(2) + 's'); });
  });

  $$('[data-hero]').forEach(function (hero) {
    var slides = $$('.hero__slide', hero);
    if (!slides.length) return;
    var dur = parseInt(hero.getAttribute('data-autoplay'), 10) || 0;
    var bar = $('.hero__bar i', hero);
    var cur = $('[data-hero-cur]', hero);
    var nextT = $('[data-hero-next-title]', hero);
    var nextImg = $('[data-hero-next-img]', hero);
    var i = 0, timer = null;
    if (bar && dur) bar.style.setProperty('--dur', dur + 's');
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function go(n) {
      slides[i].classList.remove('is-active');
      slides[i].setAttribute('aria-hidden', 'true');
      i = (n + slides.length) % slides.length;
      slides[i].classList.add('is-active');
      slides[i].removeAttribute('aria-hidden');
      if (cur) cur.textContent = pad(i + 1);
      var nx = slides[(i + 1) % slides.length];
      if (nextT) nextT.textContent = nx.getAttribute('data-title') || '';
      if (nextImg) {
        var src = nx.getAttribute('data-thumb');
        nextImg.innerHTML = src ? '<img src="' + src + '" alt="" loading="lazy">' : nextImg.getAttribute('data-fallback') || '';
      }
      restart();
    }
    function restart() {
      if (!dur || slides.length < 2) return;
      clearTimeout(timer);
      if (bar) { bar.classList.remove('run'); void bar.offsetWidth; bar.classList.add('run'); }
      timer = setTimeout(function () { go(i + 1); }, dur * 1000);
    }
    $$('[data-hero-prev]', hero).forEach(function (b) { b.addEventListener('click', function () { go(i - 1); }); });
    $$('[data-hero-next]', hero).forEach(function (b) { b.addEventListener('click', function () { go(i + 1); }); });
    var sx = null;
    hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', function (e) {
      if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) go(dx < 0 ? i + 1 : i - 1);
    });
    go(0);
  });

  $$('[data-tabs]').forEach(function (box) {
    var tabs = $$('[role="tab"]', box);
    var panels = $$('[role="tabpanel"]', box);
    function show(idx) {
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === idx ? 'true' : 'false'); t.tabIndex = k === idx ? 0 : -1; });
      panels.forEach(function (p, k) {
        p.classList.toggle('is-active', k === idx);
        p.hidden = k !== idx;
        if (k === idx) $$('[data-reveal]', p).forEach(function (el) { el.classList.add('is-in'); });
      });
    }
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { show(k); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          var n = (k + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
          show(n); tabs[n].focus();
        }
      });
    });
    show(0);
  });

  $$('.tile').forEach(function (t) {
    t.addEventListener('pointermove', function (e) {
      var r = t.getBoundingClientRect();
      t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      t.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  var par = $$('[data-parallax], .split__media img');
  var sx = $$('[data-scroll-x]');
  function onScrollFx() {
    if (reduce) return;
    var vh = window.innerHeight;
    par.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.transform = 'translate3d(0,' + (p * -8).toFixed(2) + '%,0)';
    });    sx.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var speed = parseFloat(el.getAttribute('data-scroll-x')) || 1;
      var p = (vh - r.top) / (vh + r.height);
      el.style.transform = 'translate3d(' + ((p - 0.5) * -30 * speed).toFixed(2) + 'vw,0,0)';
    });
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { onScrollHdr(); onScrollFx(); ticking = false; });
  }, { passive: true });
  onScrollHdr(); onScrollFx();

  if ('IntersectionObserver' in window) {
    var offIO = new IntersectionObserver(function (en) { en.forEach(function (x) { x.target.classList.toggle('is-off', !x.isIntersecting); }); }, { rootMargin: '120px 0px' });
    $$('.orn-title').forEach(function (el) { offIO.observe(el); });
  }

  var wa = $('.wa');
  if (wa) {
    setTimeout(function () { wa.classList.add('is-hint'); }, 3500);
    setTimeout(function () { wa.classList.remove('is-hint'); }, 9000);
  }

})();

