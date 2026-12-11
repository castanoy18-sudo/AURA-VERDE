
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
  var prog = hdr && hdr.querySelector('.hdr__prog');
  var lastSolid = null, lastHidden = null, lastP = '';
  function onScrollHdr() {
    var y = window.scrollY;
    if (!hdr || document.body.classList.contains('qv-lock')) return; /* con la ficha abierta el scroll está fijado */
    /* primero se lee (scrollHeight) y luego se escribe: evita forzar layout en cada frame de scroll */
    var dh = document.documentElement.scrollHeight - window.innerHeight;
    var solid = y > 40;
    var hidden = y > 400 && y > lastY && !document.body.classList.contains('menu-open');
    if (solid !== lastSolid) { hdr.classList.toggle('is-solid', solid); lastSolid = solid; }
    if (hidden !== lastHidden) { hdr.classList.toggle('is-hidden', hidden); lastHidden = hidden; }
    var p = dh > 0 ? Math.min(1, Math.max(0, y / dh)).toFixed(4) : '0';
    /* se escribe directo en la barra (no en el header): así no se recalcula el estilo del logo/laureles en cada scroll */
    if (p !== lastP) { if (prog) prog.style.transform = 'scaleX(' + p + ')'; lastP = p; }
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

  /* brillo que sigue al cursor: una sola escritura por frame (antes: lectura de layout en cada evento) */
  $$('.tile').forEach(function (t) {
    var px = 0, py = 0, pend = false;
    t.addEventListener('pointermove', function (e) {
      px = e.clientX; py = e.clientY;
      if (pend) return; pend = true;
      requestAnimationFrame(function () {
        pend = false;
        var r = t.getBoundingClientRect();
        t.style.setProperty('--mx', (px - r.left) + 'px');
        t.style.setProperty('--my', (py - r.top) + 'px');
      });
    });
  });

  /* Parallax: solo se calculan los elementos que están cerca de la pantalla (IntersectionObserver),
     y todas las lecturas de layout van juntas antes de las escrituras (sin layout thrashing). */
  var par = $$('[data-parallax], .split__media img');
  var sx = $$('[data-scroll-x]');
  par.forEach(function (el) { el.__v = true; });
  sx.forEach(function (el) { el.__v = true; });
  if ('IntersectionObserver' in window) {
    var fxIO = new IntersectionObserver(function (en) {
      en.forEach(function (x) { x.target.__fx.__v = x.isIntersecting; });
      requestAnimationFrame(onScrollFx);
    }, { rootMargin: '200px 0px' });
    par.forEach(function (el) { var p = el.parentElement; p.__fx = el; fxIO.observe(p); });
    sx.forEach(function (el) { el.__fx = el; fxIO.observe(el); });
  }
  var fxJobs = [];
  function onScrollFx() {
    if (reduce) return;
    var vh = window.innerHeight, n = 0, i, el, r;
    fxJobs.length = 0;
    for (i = 0; i < par.length; i++) {
      el = par[i]; if (!el.__v) continue;
      r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) continue;
      fxJobs[n++] = [el, 'translate3d(0,' + (((r.top + r.height / 2 - vh / 2) / vh) * -8).toFixed(2) + '%,0)'];
    }
    for (i = 0; i < sx.length; i++) {
      el = sx[i]; if (!el.__v) continue;
      r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;
      var speed = parseFloat(el.getAttribute('data-scroll-x')) || 1;
      var p = (vh - r.top) / (vh + r.height);
      fxJobs[n++] = [el, 'translate3d(' + ((p - 0.5) * -30 * speed).toFixed(2) + 'vw,0,0)'];
    }
    for (i = 0; i < n; i++) fxJobs[i][0].style.transform = fxJobs[i][1];
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { onScrollHdr(); onScrollFx(); ticking = false; });
  }, { passive: true });
  onScrollHdr(); onScrollFx();

  if ('IntersectionObserver' in window) {
    var offIO = new IntersectionObserver(function (en) { en.forEach(function (x) { x.target.classList.toggle('is-off', !x.isIntersecting); }); }, { rootMargin: '120px 0px' });
    /* todo lo que tiene animación infinita se pausa cuando sale de pantalla (mismo look, 0 CPU fuera de vista) */
    $$('.orn-title, .mq, .brandsec, .chain3d, .tl, .brocado, .h3d, .section, .cf-sec, #detalle').forEach(function (el) { offIO.observe(el); });
  }

  /* pestaña en segundo plano: todas las animaciones en pausa (0 CPU/GPU) */
  document.addEventListener('visibilitychange', function () { document.documentElement.classList.toggle('tab-off', document.hidden); });

  /* botón flotante de WhatsApp: se oculta mientras se ve el pie de página (ahí ya hay botón propio) */
  var wa = $('.wa'), ft = $('.ftr');
  if (wa && ft && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { wa.classList.toggle('is-gone', en[0].isIntersecting); }, { threshold: 0 }).observe(ft);
  }

})();

