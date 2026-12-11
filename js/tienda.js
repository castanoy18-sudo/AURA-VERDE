

(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = false; /* animaciones siempre activas */
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var ART = {
    hero: '<svg class="jart" viewBox="0 0 440 440" aria-hidden="true"><g class="spin"><circle cx="220" cy="220" r="214" fill="none" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="2 10"/></g><g class="spin-r"><circle cx="220" cy="220" r="184" fill="none" stroke="currentColor" stroke-opacity=".4" stroke-dasharray="90 40 4 40"/></g><circle cx="220" cy="262" r="94" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="220" cy="262" r="81" fill="none" stroke="currentColor" stroke-width=".8" stroke-opacity=".6"/><path d="M188 168l15-23h34l15 23-32 37z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M188 168h64M203 145l9 23 8 37 8-37 9-23M212 168l8-23 8 23" fill="none" stroke="currentColor" stroke-width=".8" stroke-opacity=".8"/><path class="glint" d="M264 126l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill="#E2C27A"/><path class="glint" d="M166 120l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" fill="#E2C27A"/></svg>',
    ring: '<svg class="jart" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="74" r="30" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="60" cy="74" r="26" fill="none" stroke="currentColor" stroke-width=".6" stroke-opacity=".5"/><path d="M47 40l6-10h14l6 10-13 14z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M47 40h26M53 30l4 10 3 14 3-14 4-10" fill="none" stroke="currentColor" stroke-width=".6"/></svg>',
    necklace: '<svg class="jart" viewBox="0 0 120 120" aria-hidden="true"><path d="M16 12q44 92 88 0" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="1 3"/><path d="M16 12q44 88 88 0" fill="none" stroke="currentColor" stroke-width=".8"/><path d="M60 58l10 16-10 24-10-24z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M50 74h20M60 58v40" stroke="currentColor" stroke-width=".6"/></svg>',
    earring: '<svg class="jart" viewBox="0 0 120 120" aria-hidden="true"><path d="M36 14q-8 10 0 18M84 14q-8 10 0 18M36 32v12M84 32v12" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M36 44l10 18-10 30-10-30zM84 44l10 18-10 30-10-30z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>',
    bracelet: '<svg class="jart" viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="60" rx="46" ry="26" fill="none" stroke="currentColor" stroke-width="1.2"/><ellipse cx="60" cy="60" rx="38" ry="19" fill="none" stroke="currentColor" stroke-width=".6" stroke-opacity=".6"/><circle cx="60" cy="86" r="3.5" fill="currentColor"/><circle cx="34" cy="80" r="2.5" fill="currentColor"/><circle cx="86" cy="80" r="2.5" fill="currentColor"/></svg>',
    pendant: '<svg class="jart" viewBox="0 0 120 120" aria-hidden="true"><path d="M60 8v26" stroke="currentColor" stroke-width="1" stroke-dasharray="1 3"/><circle cx="60" cy="38" r="4" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="60" cy="72" r="28" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="60" cy="72" r="22" fill="none" stroke="currentColor" stroke-width=".6" stroke-opacity=".6"/><path d="M60 60l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="currentColor"/></svg>'
  };
  function art(kind) { return ''; } /* figuras eliminadas: aquí van tus imágenes */
  $$('[data-art-slot]').forEach(function (el) { el.innerHTML = art(el.getAttribute('data-art-slot')); });
  var nt = $('[data-hero-next-img]');
  if (nt) nt.setAttribute('data-fallback', '<div style="width:44px;color:var(--gold)">' + ART.ring + '</div>');

  function saludo() { var h = new Date().getHours(); return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; }
  function fill(t, j) {
    return t.replace(/\{saludo\}/g, saludo()).replace(/\{marca\}/g, CONFIG.marca).replace(/\{nombre\}/g, j ? j.nombre : '').replace(/\{ref\}/g, j ? j.ref : '');
  }
  /* Dirección pública para compartir. Nunca usa rutas locales (file:///C:/...). */
  function baseURL() {
    var b = String(CONFIG.sitio || '').replace(/\s+/g, '').replace(/#.*$/, '');
    if (b) return b;
    return /^https?:$/.test(location.protocol) ? location.href.split('#')[0] : '';
  }
  function waLink(text) { return 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(text); }
  (function () {
    var n = String(CONFIG.whatsapp || '').replace(/\D/g, ''), t = '+' + n;
    if (/^57\d{10}$/.test(n)) t = '+57 ' + n.slice(2, 5) + ' ' + n.slice(5, 8) + ' ' + n.slice(8);
    var f = document.getElementById('ftr-wa'); if (f) f.textContent = t;
    var h = document.getElementById('ftr-hr'); if (h) { if (CONFIG.horario) h.textContent = CONFIG.horario; else h.parentNode.removeChild(h); }
  })();
  $$('[data-wa]').forEach(function (a) { a.href = waLink(fill(CONFIG.mensajes[a.getAttribute('data-wa')] || CONFIG.mensajes.general)); });
  $('#yr').textContent = new Date().getFullYear();

  var annHTML = '';
  for (var r = 0; r < 4; r++) CONFIG.anuncios.forEach(function (t) { annHTML += '<span class="ann__item">' + esc(t) + '</span>'; });
  $('#ann').innerHTML = annHTML;


  var grupos = [];
  CATEGORIAS.forEach(function (c) { if (grupos.indexOf(c.grupo) < 0) grupos.push(c.grupo); });
  if (grupos.length < 2) $('#cat-tabs').style.display = 'none';
  $('#cat-tabs').innerHTML = grupos.map(function (g, i) {
    return '<button class="cats__tab" type="button" role="tab" id="ct-' + i + '" aria-controls="cp-' + i + '" aria-selected="' + (i ? 'false' : 'true') + '">' + esc(g) + '</button>';
  }).join('');
  function countFor(c) { return JOYAS.filter(function (j) { return match(j, { campo: c.campo, valor: c.valor }); }).length; }
  /* Categorías: índice editorial. Lista a la izquierda, vitrina a la derecha que cambia al pasar el cursor.
     Foto opcional por categoría: en datos.js agrega foto: 'fotos/anillos.jpg' al bloque. */
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>';
  $('#cat-panels').innerHTML = grupos.map(function (g, i) {
    var n = 0, rows = '', figs = '';
    CATEGORIAS.filter(function (c) { return c.grupo === g; }).forEach(function (c) {
      var k = countFor(c), num = (n + 1 < 10 ? '0' : '') + (n + 1), on = n === 0 ? ' is-on' : '';
      rows += '<a class="cx__row' + on + '" href="#catalogo" data-reveal data-campo="' + esc(c.campo) + '" data-valor="' + esc(c.valor) + '" data-label="' + esc(c.nombre) + '" data-i="' + n + '">' +
        '<span class="cx__idx">' + num + '</span>' +
        '<span class="cx__main"><span class="cx__name">' + esc(c.nombre) + '</span><span class="cx__sub">' + esc(c.sub) + '</span></span>' +
        '<span class="cx__count"><b>' + k + '</b>' + (k === 1 ? ' pieza' : ' piezas') + '</span>' +
        '<span class="cx__go">' + ARROW + '</span></a>';
      figs += '<div class="cx__fig' + on + '">' + (c.foto ? '<img src="' + esc(c.foto) + '" alt="" loading="lazy" decoding="async">' : '<span class="cx__crown"></span>') +
        '<span class="cx__num">' + num + '</span><span class="cx__cap"><small>Colección</small>' + esc(c.nombre) + '</span></div>';
      n++;
    });
    return '<div class="cats__panel cx' + (i ? '' : ' is-active') + '" role="tabpanel" id="cp-' + i + '" aria-labelledby="ct-' + i + '"' + (i ? ' hidden' : '') + ' data-stagger=".08">' +
      '<div class="cx__list">' + rows + '</div><div class="cx__stage" aria-hidden="true">' + figs + '</div></div>';
  }).join('');
  $$('.cx').forEach(function (box) {
    var rows = $$('.cx__row', box), figs = $$('.cx__fig', box), cur = 0;
    function on(k) {
      if (k === cur) return;
      rows[cur].classList.remove('is-on'); figs[cur].classList.remove('is-on');
      cur = k; rows[k].classList.add('is-on'); figs[k].classList.add('is-on');
    }
    rows.forEach(function (r, k) {
      r.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') on(k); });
      r.addEventListener('focus', function () { on(k); });
    });
  });
  $('#mega-cats').innerHTML = CATEGORIAS.filter(function (c) { return c.campo === 'cat'; }).map(function (c) {
    return '<a href="#catalogo" data-campo="cat" data-valor="' + esc(c.valor) + '" data-label="' + esc(c.nombre) + '">' + esc(c.nombre) + '</a>';
  }).join('');
  $('#ftr-cats').innerHTML = CATEGORIAS.filter(function (c) { return c.campo === 'cat'; }).map(function (c) {
    return '<li><a href="#catalogo" data-campo="cat" data-valor="' + esc(c.valor) + '" data-label="' + esc(c.nombre) + '">' + esc(c.nombre) + '</a></li>';
  }).join('');

  var state = { campo: null, valor: null, label: 'Todo', q: '' };
  var visibles = JOYAS.slice();
  function match(j, f) {
    if (!f.campo) return true;
    var v = j[f.campo];
    return Array.isArray(v) ? v.indexOf(f.valor) > -1 : v === f.valor;
  }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function searchText(j) {
    return norm([j.nombre, j.ref, j.cat, j.metal, j.piedra, (j.ocasion || []).join(' '), j.desc].join(' '));
  }
  var catNames = [];
  JOYAS.forEach(function (j) { if (catNames.indexOf(j.cat) < 0) catNames.push(j.cat); });

  state.occ = null; state.sort = 'rec'; state.fav = false; state.view = 'grid';
  var occNames = [];
  JOYAS.forEach(function (j) { (j.ocasion || []).forEach(function (o) { if (occNames.indexOf(o) < 0) occNames.push(o); }); });
  var favs = [];
  try { favs = JSON.parse(localStorage.getItem('av_favs') || '[]') || []; } catch (er) { favs = []; }
  function saveFavs() { try { localStorage.setItem('av_favs', JSON.stringify(favs)); } catch (er) { /* sin almacenamiento */ } }
  function isFav(ref) { return favs.indexOf(ref) > -1; }
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';

  function passes(j, ignoreCat) {
    var q = norm(state.q.trim());
    if (!ignoreCat && !match(j, state)) return false;
    if (state.occ && (j.ocasion || []).indexOf(state.occ) < 0) return false;
    if (state.fav && !isFav(j.ref)) return false;
    if (q && searchText(j).indexOf(q) < 0) return false;
    return true;
  }
  function priceNum(j) { var n = parseInt(String(j.precio || '').replace(/\D/g, ''), 10); return n > 0 ? n : 0; }
  function sortList(list) {
    var a = list.slice(), s = state.sort;
    function ix(x, y) { return JOYAS.indexOf(x) - JOYAS.indexOf(y); }
    if (s === 'nuevo') a.sort(function (x, y) { return ((y.tag === 'Nuevo') - (x.tag === 'Nuevo')) || ix(x, y); });
    else if (s === 'az') a.sort(function (x, y) { return x.nombre.localeCompare(y.nombre, 'es') || ix(x, y); });
    else if (s === 'pa' || s === 'pd') a.sort(function (x, y) {
      var px = priceNum(x), py = priceNum(y);
      if (!px && !py) return ix(x, y); if (!px) return 1; if (!py) return -1;
      return s === 'pa' ? px - py : py - px;
    });
    return a;
  }

  function renderChips() {
    var total = JOYAS.filter(function (j) { return passes(j, true); }).length;
    var html = '<button class="chip' + (!state.campo ? ' is-on' : '') + '" type="button" data-chip="" aria-pressed="' + (!state.campo) + '">Todo<em class="n">' + total + '</em></button>';
    html += catNames.map(function (c) {
      var on = state.campo === 'cat' && state.valor === c;
      var n = JOYAS.filter(function (j) { return j.cat === c && passes(j, true); }).length;
      return '<button class="chip' + (on ? ' is-on' : '') + (n ? '' : ' is-zero') + '" type="button" data-chip="' + esc(c) + '" aria-pressed="' + on + '">' + esc(c) + '<em class="n">' + n + '</em></button>';
    }).join('');
    if (state.campo && state.campo !== 'cat') {
      html += '<button class="chip is-on" type="button" data-chip="" aria-label="Quitar filtro ' + esc(state.label) + '">' + esc(state.label) + '<span class="chip-x">×</span></button>';
    }
    var box = $('#chips'); box.innerHTML = html;
    var on = box.querySelector('.is-on');
    if (on && box.scrollWidth > box.clientWidth) box.scrollTo({ left: Math.max(0, on.offsetLeft - 24), behavior: reduce ? 'auto' : 'smooth' });

    var pills = [];
    if (state.campo) pills.push(['campo', state.label]);
    if (state.occ) pills.push(['occ', state.occ]);
    if (state.q.trim()) pills.push(['q', '“' + state.q.trim() + '”']);
    if (state.fav) pills.push(['fav', 'Solo favoritas']);
    $('#pills').innerHTML = pills.map(function (p) { return '<button class="pill" type="button" data-clear="' + p[0] + '">' + esc(p[1]) + '<i aria-hidden="true">×</i><span class="sr-only">Quitar filtro</span></button>'; }).join('') +
      (pills.length > 1 ? '<button class="pill pill--ghost" type="button" data-clear="all">Limpiar todo</button>' : '');
    $('.search__x').hidden = !$('#q').value;
    var fb = $('[data-fav-filter]'); fb.setAttribute('aria-pressed', state.fav ? 'true' : 'false');
    $$('[data-view]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-view') === state.view ? 'true' : 'false'); });
    updateFavUI();
  }

  function tagSlug(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function cardHTML(j, i) {
    var media = j.fotos && j.fotos.length
      ? '<img src="' + esc(j.fotos[0]) + '" alt="' + esc(j.nombre) + '" loading="lazy" decoding="async">' + (j.fotos[1] ? '<img src="' + esc(j.fotos[1]) + '" alt="" loading="lazy" decoding="async">' : '')
      : '<span class="pcard__art" aria-hidden="true">' + art(j.arte) + '</span>';
    var f = isFav(j.ref);
    return '<article class="pcard is-out" data-i="' + i + '" data-ref="' + esc(j.ref) + '" data-tag="' + tagSlug(j.tag) + '">' +
      '<button class="pcard__open" type="button" aria-label="Ver detalles de ' + esc(j.nombre) + '">' +
      '<span class="pcard__media">' + (j.tag ? '<span class="pcard__badge pcard__badge--' + tagSlug(j.tag) + '">' + esc(j.tag) + '</span>' : '') + media +
      '<span class="pcard__cta">Ver detalles <span>→</span></span></span>' +
      '<span class="pcard__info"><span class="pcard__row"><span class="pcard__type">' + esc(j.cat) + '<span class="dotm"> · ' + esc(j.metal) + '</span></span><span class="pcard__ref">' + esc(j.ref) + '</span></span>' +
      '<span class="pcard__title">' + esc(j.nombre) + '</span>' +
      '<span class="price">' + (j.precio ? esc(j.precio) : 'Precio a consultar') + '</span></span></button>' +
      '<button class="pcard__fav" type="button" data-fav="' + esc(j.ref) + '" aria-pressed="' + f + '" aria-label="' + (f ? 'Quitar de favoritas: ' : 'Guardar en favoritas: ') + esc(j.nombre) + '">' + HEART + '</button>' +
      '<a class="pcard__wa" href="' + waLink(fill(CONFIG.mensajes.joya, j)) + '" target="_blank" rel="noopener" aria-label="Preguntar por ' + esc(j.nombre) + ' en WhatsApp"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#i-wa"/></svg></a>' +
      '</article>';
  }

  var grid = $('#grid');
  var renderTimer = null;
  var revealIO = ('IntersectionObserver' in window) ? new IntersectionObserver(function (en) {
    en.forEach(function (x) {
      if (!x.isIntersecting) return;
      var c = x.target; revealIO.unobserve(c);
      c.style.transitionDelay = ((+c.getAttribute('data-n') || 0) % 4) * 70 + 'ms';
      c.classList.remove('is-out');
      setTimeout(function () { c.style.transitionDelay = ''; }, 1100);
    });
  }, { threshold: 0.06, rootMargin: '0px 0px -3% 0px' }) : null;

  /* Móvil: se muestran pocas joyas y el botón "Ver más" abre las siguientes */
  var PAGE = 8, shown = PAGE;
  var mqCat = window.matchMedia('(max-width:720px)');
  var vermas = $('#vermas'), vermasBtn = $('#vermas-btn'), vermasN = $('#vermas-n');

  function renderGrid(animateOut) {
    visibles = sortList(JOYAS.filter(function (j) { return passes(j, false); }));
    if (animateOut) shown = PAGE;
    var draw = function () {
      grid.className = 'pgrid' + (state.view === 'large' ? ' pgrid--large' : '');
      var lista = mqCat.matches ? visibles.slice(0, shown) : visibles;
      updateVermas();
      grid.innerHTML = visibles.length
        ? lista.map(function (j) { return cardHTML(j, JOYAS.indexOf(j)); }).join('')
        : '<div class="cat-empty"><span class="cat-empty__em" aria-hidden="true"></span><p class="h-md">' + (state.fav && !favs.length ? 'Aún no tienes favoritas.' : 'No encontramos esa pieza.') + '</p>' +
          '<p>' + (state.fav && !favs.length ? 'Toca el corazón de las joyas que te gusten y las guardamos aquí.' : 'Prueba con otra categoría o escríbenos y la buscamos o la diseñamos para ti.') + '</p>' +
          '<div class="cat-empty__a"><button class="btn btn--ghost" type="button" data-clear="all">Limpiar filtros</button><a class="btn btn--gold" data-wa="general" target="_blank" rel="noopener" href="' + waLink(fill(CONFIG.mensajes.general)) + '">Escribir por WhatsApp</a></div></div>';
      $('#count').innerHTML = '<b>' + visibles.length + '</b>' + (visibles.length === 1 ? 'pieza' : 'piezas');
      $$('.pcard', grid).forEach(function (c, k) {
        c.setAttribute('data-n', k);
        if (revealIO && !reduce) revealIO.observe(c); else c.classList.remove('is-out');
      });
    };
    clearTimeout(renderTimer);
    draw();
    renderChips();
  }

  function updateVermas() {
    var resto = visibles.length - Math.min(shown, visibles.length);
    if (vermas) vermas.hidden = !mqCat.matches || resto <= 0;
    if (vermasN) vermasN.textContent = resto > 0 ? '(' + Math.min(PAGE, resto) + ' de ' + resto + ' restantes)' : '';
  }
  if (vermasBtn) vermasBtn.addEventListener('click', function () {
    var ya = grid.querySelectorAll('.pcard').length;
    shown += PAGE;
    grid.insertAdjacentHTML('beforeend', visibles.slice(ya, shown).map(function (j) { return cardHTML(j, JOYAS.indexOf(j)); }).join(''));
    $$('.pcard', grid).forEach(function (c, k) {
      if (k < ya) return;
      c.setAttribute('data-n', k - ya);
      if (revealIO && !reduce) revealIO.observe(c); else c.classList.remove('is-out');
    });
    updateVermas();
  });
  (mqCat.addEventListener ? mqCat.addEventListener('change', function () { shown = PAGE; renderGrid(false); }) : mqCat.addListener(function () { shown = PAGE; renderGrid(false); }));

  function setFilter(campo, valor, label) {
    if (campo === 'ocasion') { state.campo = null; state.valor = null; state.label = 'Todo'; state.occ = valor || null; }
    else { state.campo = campo || null; state.valor = valor || null; state.label = label || 'Todo'; }
    renderGrid(true);
  }
  function clearFilter(k) {
    if (k === 'campo') { state.campo = null; state.valor = null; state.label = 'Todo'; }
    else if (k === 'occ') state.occ = null;
    else if (k === 'q') { state.q = ''; $('#q').value = ''; }
    else if (k === 'fav') state.fav = false;
    else { state.campo = null; state.valor = null; state.label = 'Todo'; state.occ = null; state.q = ''; $('#q').value = ''; state.fav = false; }
    renderGrid(true);
  }

  var catInView = false;
  function favMessage() {
    var lines = [];
    favs.forEach(function (r) { JOYAS.forEach(function (j) { if (j.ref === r) lines.push('• ' + j.nombre + ' (ref. ' + j.ref + ')'); }); });
    return fill('{saludo}, {marca}.\nMe interesan las siguientes piezas:\n\n') + lines.join('\n') + '\n\n¿Podrían confirmarme precio y disponibilidad? Gracias de antemano.';
  }
  function updateFavUI() {
    var n = favs.length;
    $('#fav-n').textContent = n;
    $('#favbar-n').textContent = n;
    $('.favbtn').classList.toggle('has-fav', n > 0);
    $('#favbar-go').href = n ? waLink(favMessage()) : '#';
    $('#favbar').classList.toggle('is-on', n > 0 && catInView);
  }
  function toggleFav(ref, btn) {
    var k = favs.indexOf(ref);
    if (k > -1) favs.splice(k, 1); else favs.push(ref);
    saveFavs();
    var on = isFav(ref);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.classList.remove('pop'); void btn.offsetWidth; if (on) btn.classList.add('pop');
    updateFavUI();
    if (state.fav) renderGrid(true);
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { catInView = en[0].isIntersecting; updateFavUI(); }, { threshold: 0 }).observe($('#catalogo'));
  else catInView = true;

  document.addEventListener('click', function (e) {
    var t = e.target;
    var fv = t.closest('[data-fav]'); if (fv) { toggleFav(fv.getAttribute('data-fav'), fv); return; }
    if (t.closest('[data-fav-filter]')) { state.fav = !state.fav; renderGrid(true); return; }
    if (t.closest('[data-fav-clear]')) { favs = []; saveFavs(); $$('[data-fav]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); updateFavUI(); if (state.fav) renderGrid(true); return; }
    var cl = t.closest('[data-clear]'); if (cl) { clearFilter(cl.getAttribute('data-clear')); return; }
    var oc = t.closest('[data-occ]'); if (oc) { state.occ = oc.getAttribute('data-occ') || null; renderGrid(true); return; }
    var vw = t.closest('[data-view]'); if (vw) { state.view = vw.getAttribute('data-view'); grid.className = 'pgrid' + (state.view === 'large' ? ' pgrid--large' : ''); renderChips(); return; }
    var chip = t.closest('[data-chip]');
    if (chip) { var v = chip.getAttribute('data-chip'); setFilter(v ? 'cat' : null, v, v || 'Todo'); return; }
    var f = t.closest('[data-campo]');
    if (f) {
      e.preventDefault();
      setFilter(f.getAttribute('data-campo'), f.getAttribute('data-valor'), f.getAttribute('data-label'));
      $('#catalogo').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      return;
    }
    var hf = t.closest('[data-filter-cat],[data-filter-occ]');
    if (hf) {
      var cat = hf.getAttribute('data-filter-cat'), occ = hf.getAttribute('data-filter-occ');
      if (cat) setFilter('cat', cat, cat); else setFilter('ocasion', occ, occ);
    }
    var fs = t.closest('[data-focus-search]');
    if (fs) setTimeout(function () { $('#q').focus({ preventScroll: true }); }, 700);
    if (t.closest('.pcard__wa')) return;
    var card = t.closest('.pcard[data-i]');
    if (card) openQV(parseInt(card.getAttribute('data-i'), 10), card);
  });
  var qTimer;
  $('#q').addEventListener('input', function (e) {
    $('.search__x').hidden = !e.target.value;
    clearTimeout(qTimer);
    qTimer = setTimeout(function () { state.q = e.target.value; renderGrid(true); }, 180);
  });
  $('#sort').addEventListener('change', function (e) { state.sort = e.target.value; renderGrid(true); });

  var qv = $('#qv'), current = -1, lastCard = null;
  var qvLink = '', qvSz = null, qvLab = '', qvUnit = '';
  function nums(t) { return (String(t || '').match(/\d+(?:[.,]\d+)?/g) || []).map(function (x) { return parseFloat(x.replace(',', '.')); }); }
  function qvWa() {
    var j = JOYAS[current], m = fill(CONFIG.mensajes.joya, j);
    if (qvSz != null) m += '\n*' + qvLab + ':* ' + qvSz;
    $('#qv-wa').href = waLink(m + qvLink);
  }
  function buildSize(j) {
    var box = $('#qv-size'), sp = j.specs || {}, opts = [], tab = 'anillos', pre = window.AV_TALLA || {};
    qvSz = null; qvLab = 'Talla'; qvUnit = '';
    if (j.cat === 'Anillos') {
      var r = String(sp['Tallas'] || '').match(/(\d+(?:[.,]\d+)?)\s*a\s*(\d+(?:[.,]\d+)?)/), lo = 4, hi = 11;
      if (r) { lo = parseFloat(r[1].replace(',', '.')); hi = parseFloat(r[2].replace(',', '.')); }
      for (var s = lo; s <= hi; s += 0.5) opts.push(s);
    } else if (j.cat === 'Pulseras') {
      qvLab = 'Largo de pulsera'; qvUnit = ' cm'; tab = 'pulseras'; opts = nums(sp['Largo']); if (!opts.length) opts = [16, 17, 18, 19, 20];
    } else if (j.cat === 'Collares') {
      qvLab = 'Largo de cadena'; qvUnit = ' cm'; tab = 'cadenas'; opts = nums(sp['Largo']); if (!opts.length) opts = [40, 45, 50, 55, 60];
    }
    if (!opts.length) { box.hidden = true; qvWa(); return; }
    var want = j.cat === 'Anillos' ? pre.anillo : j.cat === 'Pulseras' ? pre.pulsera : null, best = null;
    if (want != null) opts.forEach(function (o) { if (Math.abs(o - want) <= 1 && (best == null || Math.abs(o - want) < Math.abs(best - want))) best = o; });
    if (opts.length === 1) best = opts[0];
    function fx(x) { return String(x).replace('.', ',') + qvUnit; }
    if (best != null) qvSz = fx(best);
    box.innerHTML = '<div class="qv__szh"><span>' + (j.cat === 'Anillos' ? 'Elige tu talla' : 'Elige el largo') + '</span><a href="#tallas" data-tab="' + tab + '">¿No sabes cuál es? Mídete aquí</a></div><div class="qv__chips">' +
      opts.map(function (o) { return '<button type="button" class="qv__chip" aria-pressed="' + (o === best) + '">' + fx(o) + '</button>'; }).join('') + '</div>';
    box.hidden = false; qvWa();
  }
  $('#qv-size').addEventListener('click', function (e) {
    var a = e.target.closest('a[data-tab]'), c = e.target.closest('.qv__chip');
    if (a) { closeQV(); var t = $('#tl-t-' + a.getAttribute('data-tab')); if (t) t.click(); return; }
    if (!c) return;
    var on = c.getAttribute('aria-pressed') === 'true';
    $$('.qv__chip', this).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
    if (on) qvSz = null; else { c.setAttribute('aria-pressed', 'true'); qvSz = c.textContent; }
    qvWa();
  });
  function fillQV(j) {
    var fotos = j.fotos && j.fotos.length ? j.fotos : null;
    var slides = fotos ? fotos.map(function (src, k) { return '<div class="qv__img' + (k ? '' : ' is-active') + '"><img src="' + esc(src) + '" alt="' + esc(j.nombre) + '"></div>'; }).join('')
      : '<div class="qv__img is-active">' + art(j.arte) + '</div>';
    var thumbs = fotos && fotos.length > 1 ? '<div class="qv__thumbs">' + fotos.map(function (src, k) {
      return '<button class="qv__thumb" type="button" data-k="' + k + '" aria-current="' + (k ? 'false' : 'true') + '" aria-label="Foto ' + (k + 1) + '"><img src="' + esc(src) + '" alt=""></button>';
    }).join('') + '</div>' : '';
    $('#qv-media').innerHTML = slides + thumbs;
    $('#qv-cat').textContent = j.cat + (j.tag ? ' · ' + j.tag : '');
    $('#qv-ref').textContent = 'Ref. ' + j.ref;
    $('#qv-title').textContent = j.nombre;
    $('#qv-price').innerHTML = j.precio ? esc(j.precio) + ' <small>Precio de referencia</small>' : 'Precio a consultar';
    $('#qv-desc').textContent = j.desc || '';
    var extra = {};
    if (j.ocasion && j.ocasion.length) extra['Ideal para'] = j.ocasion.join(' · ');
    var allSpecs = Object.assign({}, j.specs || {}, extra);
    $('#qv-specs').innerHTML = Object.keys(allSpecs).map(function (k) { return '<div><dt>' + esc(k) + '</dt><dd>' + esc(allSpecs[k]) + '</dd></div>'; }).join('');
    var link = baseURL() ? '\n' + baseURL() + '#' + j.ref : '';
    qvLink = link; buildSize(j);
    $('#qv-share').textContent = 'Copiar enlace de esta joya';
  }
  function setHash(u) { try { history.replaceState(null, '', u); } catch (e) { /* visor sin permiso: se ignora */ } }
  function flyFrom(card, done) {
    var src = card && $('.pcard__media', card);
    var dst = $('#qv-media');
    if (!src || reduce) return done();
    var a = src.getBoundingClientRect(), b = dst.getBoundingClientRect();
    var g = document.createElement('div');
    g.className = 'qv__ghost';
    g.innerHTML = src.querySelector('img') ? '<img src="' + src.querySelector('img').src + '" alt="">' : art(JOYAS[current].arte);
    g.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px;height:' + a.height + 'px;color:var(--gold)';
    document.body.appendChild(g);
    dst.style.visibility = 'hidden';
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        g.style.left = b.left + 'px'; g.style.top = b.top + 'px'; g.style.width = b.width + 'px'; g.style.height = b.height + 'px'; g.style.borderRadius = '0px';
      });
    });
    setTimeout(function () { dst.style.visibility = ''; g.style.opacity = '0'; g.style.transition = 'opacity .3s'; setTimeout(function () { g.remove(); }, 320); done(); }, 780);
  }
  /* Bloqueo de scroll real (iOS/Android): el body se fija en su posición y al cerrar se restaura el scroll */
  var lockY = 0;
  function lockScroll() {
    if (document.body.classList.contains('qv-lock')) return;
    lockY = window.pageYOffset || document.documentElement.scrollTop || 0;
    document.body.style.top = (-lockY) + 'px';
    document.body.classList.add('qv-lock');
  }
  function unlockScroll() {
    if (!document.body.classList.contains('qv-lock')) return;
    var de = document.documentElement, sb = de.style.scrollBehavior;
    document.body.classList.remove('qv-lock');
    document.body.style.top = '';
    de.style.scrollBehavior = 'auto';
    window.scrollTo(0, lockY);
    de.style.scrollBehavior = sb;
  }
  function openQV(i, card) {
    current = i; lastCard = card || null;
    fillQV(JOYAS[i]);
    qv.classList.add('is-open'); qv.setAttribute('aria-hidden', 'false');
    lockScroll();
    setHash('#' + JOYAS[i].ref);
    if (window.innerWidth > 860) flyFrom(card, function () {});
    setTimeout(function () { $('.qv__close').focus({ preventScroll: true }); }, 60);
  }
  function closeQV() {
    qv.classList.remove('is-open'); qv.setAttribute('aria-hidden', 'true');
    unlockScroll();
    setHash(location.pathname + location.search);
    try { if (lastCard) (lastCard.querySelector('.pcard__open') || lastCard).focus({ preventScroll: true }); } catch (e) {}
  }
  function step(d) {
    var list = visibles.length ? visibles : JOYAS;
    var pos = list.indexOf(JOYAS[current]);
    var nx = list[(pos + d + list.length) % list.length];
    current = JOYAS.indexOf(nx);
    var body = $('.qv__body');
    body.style.transition = 'opacity .25s'; body.style.opacity = '0';
    setTimeout(function () { fillQV(nx); body.style.opacity = '1'; setHash('#' + nx.ref); }, 250);
  }
  $$('[data-qv-close]').forEach(function (b) { b.addEventListener('click', closeQV); });
  /* Móvil: deslizar hacia abajo cierra la ficha (solo si el contenido está arriba del todo) */
  (function () {
    var panel = $('.qv__panel'); if (!panel) return;
    var y0 = null, dy = 0, drag = false, t0 = 0;
    function mobile() { return window.innerWidth <= 860; }
    panel.addEventListener('touchstart', function (e) {
      if (!mobile() || e.touches.length !== 1) { y0 = null; return; }
      y0 = e.touches[0].clientY; dy = 0; drag = false; t0 = Date.now();
    }, { passive: true });
    panel.addEventListener('touchmove', function (e) {
      if (y0 === null || !mobile()) return;
      var d = e.touches[0].clientY - y0;
      if (!drag) {
        if (d > 8 && panel.scrollTop <= 0) { drag = true; panel.style.transition = 'none'; } else return;
      }
      dy = Math.max(0, d);
      panel.style.transform = 'translateY(' + dy + 'px)';
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    function end() {
      if (y0 === null) return;
      var was = drag, d = dy, v = d / Math.max(1, Date.now() - t0);
      y0 = null; drag = false; dy = 0;
      if (!was) return;
      panel.style.transition = ''; panel.style.transform = '';
      if (d > 110 || (d > 40 && v > 0.5)) closeQV();
    }
    panel.addEventListener('touchend', end);
    panel.addEventListener('touchcancel', end);
  })();
  $('#qv-prev').addEventListener('click', function () { step(-1); });
  $('#qv-next').addEventListener('click', function () { step(1); });
  qv.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeQV();
    if (e.key === 'ArrowRight' && e.target.tagName !== 'INPUT') step(1);
    if (e.key === 'ArrowLeft' && e.target.tagName !== 'INPUT') step(-1);
    if (e.key === 'Tab') {
      var f = $$('button, a[href]', qv).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  $('#qv-media').addEventListener('click', function (e) {
    var t = e.target.closest('.qv__thumb'); if (!t) return;
    var k = +t.getAttribute('data-k');
    $$('.qv__thumb', qv).forEach(function (x, n) { x.setAttribute('aria-current', n === k ? 'true' : 'false'); });
    $$('.qv__img', qv).forEach(function (x, n) { x.classList.toggle('is-active', n === k); });
  });
  $('#qv-share').addEventListener('click', function () {
    var j = JOYAS[current], base = baseURL();
    var url = base ? base + '#' + j.ref : j.nombre + ' (ref. ' + j.ref + ') · ' + CONFIG.marca;
    var btn = this;
    var ok = function () { btn.textContent = '¡Enlace copiado!'; };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, function () { prompt('Copia este enlace:', url); });
    else prompt('Copia este enlace:', url);
  });

  (function () {
    var ring = $('#h3d-ring'), cam = $('#h3d-cam');
    if (!ring) return;
    var panels = $$('.h3d__panel', ring);
    var N = panels.length, STEP = 40, cur = 0, R = 0, timer = null, busy = false;
    var DUR = 7, started = false, inView = true;
    var bar = $('#h3d-bar');
    function layout() {
      var w = cam.offsetWidth;
      R = Math.round((w / 2 + Math.max(24, w * 0.04)) / Math.tan((STEP / 2) * Math.PI / 180));
      panels.forEach(function (p, i) { p.style.transform = 'rotateY(' + (i * STEP) + 'deg) translateZ(' + R + 'px)'; });
      ring.classList.add('no-tr');
      ring.style.transform = 'translateZ(' + (-R) + 'px) rotateY(' + (-cur * STEP) + 'deg)';
      void ring.offsetWidth; ring.classList.remove('no-tr');
    }
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function setUI() {
      $('#h3d-cur').textContent = pad(cur + 1);
      $('#h3d-total').textContent = pad(N);
      var nx = panels[(cur + 1) % N];
      $('#h3d-ntitle').textContent = nx.getAttribute('data-title');
      $('#h3d-nthumb').innerHTML = art(nx.getAttribute('data-art'));
    }
    function go(n, fromIntro) {
      if (busy && !fromIntro) return;
      busy = true;
      var prev = cur;
      cur = (n + N) % N;
      panels.forEach(function (p, i) {
        var on = i === cur;
        p.classList.toggle('is-active', on);
        if (!on) p.classList.remove('is-shown');
        if (on) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true');
      });
      ring.style.transform = 'translateZ(' + (-R) + 'px) rotateY(' + (-cur * STEP) + 'deg)';
      if (!reduce && !fromIntro && cam.animate) {
        var far = Math.abs(cur - prev) > 1;
        cam.animate(LP ? [
          { transform: 'translateZ(0) scale(1)' },
          { transform: 'translateZ(-260px) scale(' + (far ? .72 : .82) + ')', offset: .45 },
          { transform: 'translateZ(0) scale(1)' }
        ] : [
          { transform: 'translateZ(0) scale(1)', filter: 'blur(0px)' },
          { transform: 'translateZ(-260px) scale(' + (far ? .72 : .82) + ')', filter: 'blur(' + (far ? 5 : 3) + 'px)', offset: .45 },
          { transform: 'translateZ(0) scale(1)', filter: 'blur(0px)' }
        ], { duration: 1500, easing: 'cubic-bezier(.77,0,.18,1)' });
      }
      setUI();
      setTimeout(function () { panels[cur].classList.add('is-shown'); busy = false; }, reduce ? 0 : 950);
      restart();
    }
    function restart() {
      started = true;
      clearTimeout(timer);
      if (reduce || !inView) return;
      if (bar) { bar.style.setProperty('--dur', DUR + 's'); bar.classList.remove('run'); void bar.offsetWidth; bar.classList.add('run'); }
      timer = setTimeout(function () { go(cur + 1); }, DUR * 1000);
    }
    $('#h3d-prev').addEventListener('click', function () { go(cur - 1); });
    $('#h3d-next').addEventListener('click', function () { go(cur + 1); });
    $('#h3d-next2').addEventListener('click', function () { go(cur + 1); });
    var sx = null;
    var hero = $('#hero');
    hero.addEventListener('pointerdown', function (e) { swiped = false; if (e.target.closest('a,button')) return; sx = e.clientX; });
    hero.addEventListener('pointerup', function (e) {
      if (sx === null) return; var dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 50) { swiped = true; go(dx < 0 ? cur + 1 : cur - 1); }
    });
    /* tocar la diapositiva activa = hacer lo mismo que su botón principal */
    var swiped = false;
    panels.forEach(function (p, i) {
      p.style.cursor = 'pointer';
      p.addEventListener('click', function (e) {
        if (swiped) { swiped = false; return; }
        if (e.target.closest('a,button')) return;
        if (i !== cur) { go(i); return; }
        var main = p.querySelector('.h3d__btns .btn--gold');
        if (main) main.click();
      });
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(timer); else restart(); });
    var rzT = false;
    window.addEventListener('resize', function () { if (rzT) return; rzT = true; requestAnimationFrame(function () { rzT = false; layout(); }); });
    var LP = document.documentElement.classList.contains('lp'); /* equipo débil: transiciones sin blur de pantalla completa */
    layout(); setUI();

    function intro() {
      if (reduce || !cam.animate) { panels[0].classList.add('is-shown'); restart(); return; }
      ring.classList.add('no-tr');
      ring.style.transform = 'translateZ(' + (-R) + 'px) rotateY(' + (2.5 * STEP) + 'deg)';
      void ring.offsetWidth;
      ring.classList.remove('no-tr');
      ring.style.transition = 'transform 2.2s cubic-bezier(.16,.84,.2,1)';
      ring.style.transform = 'translateZ(' + (-R) + 'px) rotateY(0deg)';
      cam.animate(LP ? [
        { transform: 'translateZ(-900px) scale(.6)', opacity: 0 },
        { transform: 'translateZ(0) scale(1)', opacity: 1 }
      ] : [
        { transform: 'translateZ(-900px) scale(.6)', filter: 'blur(10px)', opacity: 0 },
        { transform: 'translateZ(0) scale(1)', filter: 'blur(0px)', opacity: 1 }
      ], { duration: 2200, easing: 'cubic-bezier(.16,.84,.2,1)' });
      setTimeout(function () { ring.style.transition = ''; panels[0].classList.add('is-shown'); restart(); }, 1700);
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) {
      inView = en[0].isIntersecting;
      hero.classList.toggle('is-off', !inView);
      if (inView) { if (started) restart(); } else clearTimeout(timer);
    }, { threshold: 0 }).observe(hero);
    window.__startHero = intro;
  })();

  (function () {
    var track = $('#cf-track');
    if (!track) return;
    var items = JOYAS.filter(function (j) { return j.tag && tagSlug(j.tag) !== 'agotado'; });
    JOYAS.forEach(function (j) { if (items.length < 9 && items.indexOf(j) < 0) items.push(j); });
    var N = items.length, cur = 0, auto = null, hovering = false, inView = false;
    track.innerHTML = items.map(function (j, i) {
      var media = j.fotos && j.fotos.length ? '<img src="' + esc(j.fotos[0]) + '" alt="" draggable="false" decoding="async">' : '<span class="cf__art" aria-hidden="true">' + art(j.arte) + '</span>';
      return '<button class="cf__item" type="button" data-k="' + i + '" aria-label="' + esc(j.nombre) + '" tabindex="-1"><span class="cf__glow"></span>' + media + '<span class="cf__shine"></span></button>';
    }).join('');
    $('#cf-dots').innerHTML = items.map(function () { return '<span></span>'; }).join('');
    var els = $$('.cf__item', track), dots = $$('#cf-dots span');
    $$('.cf__item img', track).forEach(function (im) {
      im.addEventListener('error', function () { im.remove(); });
    });
    var num = $('#cf-num'), dust = $('#cf-dust'), dotsBox = $('#cf-dots');
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function restartBar() { var d = dots[cur]; if (!d) return; d.classList.remove('on'); void d.offsetWidth; d.classList.add('on'); }
    if (dust && !reduce) for (var q = 0; q < 5; q++) { var sp = document.createElement('i'); sp.style.cssText = 'left:' + (Math.random() * 100).toFixed(1) + '%;--s:' + (1.5 + Math.random()).toFixed(1) + 'px;--t:' + (10 + Math.random() * 8).toFixed(1) + 's;animation-delay:-' + (Math.random() * 12).toFixed(1) + 's'; dust.appendChild(sp); }
    var prevD = [], infoT = null;
    function layout() {
      var narrow = window.innerWidth < 700;
      els.forEach(function (el, i) {
        var d = i - cur;
        if (d > N / 2) d -= N; if (d < -N / 2) d += N;
        var a = Math.abs(d), s = d < 0 ? -1 : 1;
        var x = a === 0 ? 0 : s * ((narrow ? 80 : 86) + (a - 1) * (narrow ? 40 : 52));
        var z = -a * (narrow ? 150 : 200);
        var ry = -s * Math.min(a, 2) * (narrow ? 28 : 34);
        var wrapped = prevD[i] !== undefined && Math.abs(d - prevD[i]) > N / 2;
        prevD[i] = d;
        if (wrapped) { el.classList.add('is-jump'); el.style.opacity = 0; }
        el.style.transform = 'translate(-50%,-50%) translateX(' + x + '%) translateZ(' + z + 'px) rotate(' + (a ? s * 6 : 0) + 'deg)';
        if (wrapped) { void el.offsetWidth; el.classList.remove('is-jump'); }
        el.style.opacity = a > 2 ? 0 : (narrow ? (a === 0 ? 1 : a === 1 ? .6 : .3) : 1);
        /* oscurecer con una capa (opacity, compositor) en vez de filter:brightness, que re-renderiza cada tarjeta 3D */
        el.style.setProperty('--dk', (a && !narrow) ? (1 - Math.max(.35, 1 - a * .3)).toFixed(2) : '0');
        el.style.zIndex = 100 - a;
        el.style.pointerEvents = a > 3 ? 'none' : '';
        el.classList.toggle('is-far', a > 3);
        if (a) { el.style.removeProperty('--px'); el.style.removeProperty('--py'); }
        el.classList.toggle('is-active', a === 0);
      });
    }
    function info() {
      dots.forEach(function (d, i) { d.classList.toggle('on', i === cur); });
      if (num) { num.textContent = pad(cur + 1); num.classList.remove('pop'); void num.offsetWidth; num.classList.add('pop'); }
      var j = items[cur], box = $('#cf-info');
      box.classList.add('is-swap'); clearTimeout(infoT);
      infoT = setTimeout(function () {
        $('#cf-cat').textContent = j.cat + ' · ' + j.metal;
        $('#cf-name').textContent = j.nombre;
        $('#cf-price').textContent = j.precio || 'Precio a consultar';
        box.classList.remove('is-swap');
      }, 260);
      $('#cf-wa').href = waLink(fill(CONFIG.mensajes.joya, j));
    }
    function place() { layout(); info(); }
    function go(n) { cur = (n + N) % N; place(); }
    function startAuto() { stopAuto(); if (reduce) return; restartBar(); auto = setInterval(function () { if (!hovering && sx === null && inView && !document.hidden && !document.body.classList.contains('qv-lock')) go(cur + 1); }, 3800); }
    function stopAuto() { clearInterval(auto); }
    $('#cf-prev').addEventListener('click', function () { go(cur - 1); startAuto(); });
    $('#cf-next').addEventListener('click', function () { go(cur + 1); startAuto(); });
    $('#cf-open').addEventListener('click', function () { openQV(JOYAS.indexOf(items[cur]), $('.cf__item.is-active')); });
    track.addEventListener('click', function (e) {
      var b = e.target.closest('.cf__item'); if (!b || moved) return;
      var k = +b.getAttribute('data-k');
      if (k === cur) openQV(JOYAS.indexOf(items[cur]), b); else { go(k); startAuto(); }
    });
    var cf = $('#cf');
    cf.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
      if (e.key === 'Enter') openQV(JOYAS.indexOf(items[cur]), $('.cf__item.is-active'));
    });
    cf.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; hovering = true; dotsBox.classList.add('is-paused'); });
    cf.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'mouse') return; hovering = false; dotsBox.classList.remove('is-paused'); startAuto(); });
    var pmRaf = 0, pmX = 0, pmY = 0;
    cf.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || sx !== null) return;
      pmX = e.clientX; pmY = e.clientY;
      if (pmRaf) return;
      pmRaf = requestAnimationFrame(function () {
        pmRaf = 0;
        var a = $('.cf__item.is-active'); if (!a) return;
        var r = a.getBoundingClientRect(), nx = Math.max(-.5, Math.min(.5, (pmX - r.left) / r.width - .5)), ny = Math.max(-.5, Math.min(.5, (pmY - r.top) / r.height - .5));
        a.style.setProperty('--px', (-nx * 18).toFixed(1) + 'px'); a.style.setProperty('--py', (-ny * 18).toFixed(1) + 'px');
        a.style.setProperty('--mx', ((nx + .5) * 100).toFixed(0) + '%'); a.style.setProperty('--my', ((ny + .5) * 100).toFixed(0) + '%');
      });
    });
    cf.addEventListener('pointerleave', function () { if (pmRaf) { cancelAnimationFrame(pmRaf); pmRaf = 0; } var a = $('.cf__item.is-active'); if (a) { a.style.setProperty('--px', '0px'); a.style.setProperty('--py', '0px'); } });
    var sx = null, sy = 0, moved = false, lockUntil = 0, axis = '';
    cf.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      sx = e.clientX; sy = e.clientY; moved = false; axis = '';
    });
    cf.addEventListener('pointermove', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (!axis) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      }
      if (axis !== 'x') return;
      if (Math.abs(dx) > 45 && Date.now() > lockUntil) {
        go(dx < 0 ? cur + 1 : cur - 1);
        lockUntil = Date.now() + 450;
        sx = e.clientX; sy = e.clientY; moved = true; startAuto();
      }
    });
    function endDrag() { sx = null; axis = ''; setTimeout(function () { moved = false; }, 0); }
    ['pointerup', 'pointercancel', 'blur'].forEach(function (ev) { window.addEventListener(ev, endDrag); });
    cf.addEventListener('dragstart', function (e) { e.preventDefault(); });
    cf.addEventListener('contextmenu', function (e) { if (e.pointerType === 'touch') e.preventDefault(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { inView = en[0].isIntersecting; cf.classList.toggle('is-live', inView); }, { threshold: .3 }).observe(cf);
    var lastW = window.innerWidth;
    window.addEventListener('resize', function () { if (window.innerWidth !== lastW) { lastW = window.innerWidth; layout(); } });
    place(); startAuto();
  })();

  (function () {
    var h = $('#hero'); if (!h || !window.matchMedia('(hover:hover)').matches) return;
    var tk = false, ex = 0, ey = 0;
    /* las variables se escriben solo en los 6 elementos que las usan (no en todo el hero) */
    var tg = $$('.h3d__bg i, .h3d__art', h);
    function setP(x, y) { tg.forEach(function (el) { el.style.setProperty('--hx', x); el.style.setProperty('--hy', y); }); }
    h.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = h.getBoundingClientRect(); ex = (e.clientX - r.left) / r.width - .5; ey = (e.clientY - r.top) / r.height - .5;
      if (!tk) { tk = true; requestAnimationFrame(function () { setP(ex.toFixed(3), ey.toFixed(3)); tk = false; }); }
    });
    h.addEventListener('pointerleave', function () { setP(0, 0); });
  })();

  (function () {
    var sp = $('#sp'); if (!sp) return;
    function u() { if (document.body.classList.contains('qv-lock')) return; var h = document.documentElement, m = h.scrollHeight - h.clientHeight; sp.style.transform = 'scaleX(' + (m > 0 ? h.scrollTop / m : 0) + ')'; }
    var tkp = false;
    function req() { if (tkp) return; tkp = true; requestAnimationFrame(function () { tkp = false; u(); }); }
    window.addEventListener('scroll', req, { passive: true }); window.addEventListener('resize', req); u();
  })();

  (function () {
    var tilts = $$('[data-tilt]');
    if (reduce || !tilts.length) return;
    var tk = false, vh = window.innerHeight;
    /* Mismo efecto de inclinación al hacer scroll, pero:
       - solo se calcula cuando el bloque está cerca de la pantalla (IntersectionObserver)
       - no se escribe el estilo si el valor no cambió
       - al terminar (e = 1) se quita el transform/opacity y la capa: se ve igual, pero sin capa 3D gigante ni texto rasterizado en perspectiva */
    var live = new Set();
    function upd() {
      tk = false;
      live.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var p = Math.min(1, Math.max(0, (vh - r.top) / (vh * .75)));
        var e = 1 - Math.pow(1 - p, 3);
        var t, o;
        if (e >= .995) { t = 'none'; o = ''; }
        else {
          t = 'perspective(1400px) rotateX(' + ((1 - e) * 26).toFixed(2) + 'deg) translateY(' + ((1 - e) * 80).toFixed(1) + 'px) scale(' + (.86 + .14 * e).toFixed(3) + ')';
          o = (.25 + .75 * e).toFixed(3);
        }
        if (el.__t === t) return;
        el.__t = t;
        el.style.transform = t; el.style.opacity = o;
        el.style.willChange = t === 'none' ? 'auto' : 'transform, opacity';
      });
    }
    function req() { if (!tk && live.size) { tk = true; requestAnimationFrame(upd); } }
    if ('IntersectionObserver' in window) {
      var tio = new IntersectionObserver(function (en) {
        en.forEach(function (x) { if (x.isIntersecting) live.add(x.target); else live.delete(x.target); });
        req();
      }, { rootMargin: '20% 0px 20% 0px' });
      tilts.forEach(function (el) { tio.observe(el); });
    } else tilts.forEach(function (el) { live.add(el); });
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', function () { vh = window.innerHeight; req(); });
    req();
  })();

  (function () {
    var intro = $('#intro');
    function done() {
      if (!intro || intro.classList.contains('is-done')) return;
      intro.classList.add('is-done');
      setTimeout(function () { if (window.__startHero) window.__startHero(); }, 250);
      setTimeout(function () { intro.remove(); }, 1300);
    }
    if (reduce || !intro) { if (intro) intro.remove(); if (window.__startHero) window.__startHero(); return; }
    var MIN = 2000, MAX = 8000, t0 = Date.now(), loaded = false, finished = false, bar = intro.querySelector('.intro__line i');
    function setP(p) { if (bar) bar.style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(3)); }
    function finish() {
      if (finished) return; finished = true; clearInterval(tick); setP(1);
      setTimeout(done, 350);
    }
    var tick = setInterval(function () {
      var el = Date.now() - t0, k = Math.min(1, el / MIN);
      setP((1 - Math.pow(1 - k, 2)) * (loaded ? 1 : 0.92));
      if (loaded && el >= MIN) finish();
      else if (el >= MAX) finish();
    }, 100);
    function onLoad() {
      var fr = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
      fr.then(function () { loaded = true; }, function () { loaded = true; });
    }
    if (document.readyState === 'complete') onLoad(); else window.addEventListener('load', onLoad);
  })();

  /* ---------- Guía de tallas ---------- */
  (function () {
    var root = $('#tallas');
    if (!root) return;
    var tabs = $$('.tl__tab', root), panels = $$('.tl__panel', root);
    function showTab(t) {
      tabs.forEach(function (b) { var on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
      panels.forEach(function (p) { p.hidden = p.id !== t.getAttribute('aria-controls'); });
    }
    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () { showTab(b); });
      b.addEventListener('keydown', function (e) {
        var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!k) return;
        var n = tabs[(i + k + tabs.length) % tabs.length]; n.focus(); showTab(n);
      });
    });
    function num(v) { var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; }
    function fm(n, d) { return n.toFixed(d).replace('.', ','); }
    function wa(txt) { return waLink(fill('{saludo}, {marca}.\n' + txt)); }
    function hint(el, t) { el.innerHTML = '<p class="tl__hint">' + t + '</p>'; }

    /* Anillos: talla US, diámetro (mm) = 11,63 + 0,8128 x talla */
    function dia(s) { return 11.63 + 0.8128 * s; }
    var mode = 'c', half = false, cur = null;
    var inp = $('#tl-ring-in'), res = $('#tl-ring-res'), lab = $('#tl-ring-lab'), chartEl = $('#tl-chart');
    function chart() {
      var h = '<div class="tl__rh"><span>US</span><span>Diámetro</span><span>Contorno</span></div>';
      for (var s = 4; s <= 11; s += half ? 0.5 : 1) {
        var d = dia(s), c = d * Math.PI;
        h += '<button type="button" class="tl__row' + (s === cur ? ' is-hit' : '') + '" data-s="' + s + '"><span class="tl__sz"><em style="width:' + (d * 1.3) + 'px;height:' + (d * 1.3) + 'px"></em><b>' + fm(s, s % 1 ? 1 : 0) + '</b></span><span>' + fm(d, 1) + ' mm</span><span>' + fm(c, 1) + ' mm</span></button>';
      }
      chartEl.innerHTML = h;
    }
    function show(size, how) {
      cur = size; (window.AV_TALLA = window.AV_TALLA || {}).anillo = size;
      var d = dia(size), c = d * Math.PI, r = d * 1.6, lbl = fm(size, size % 1 ? 1 : 0);
      var rare = size < 4 || size > 11 ? ' Es una talla poco común: escríbenos y la hacemos a tu medida.' : '';
      var msg = (how === 'c' ? 'Medí mi dedo y la talla que me corresponde es la' : how === 'd' ? 'Medí un anillo mío y la talla que me corresponde es la' : 'Elegí en la tabla la talla') + ' ' + lbl + '. ¿Podrían confirmármela?';
      res.innerHTML = '<div class="tl__out"><svg class="tl__ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="' + (r + 3.5) + '"/><path d="M' + (50 - r) + ' 50H' + (50 + r) + '"/><text x="50" y="45">' + fm(d, 1) + ' mm</text></svg>' +
        '<div class="tl__big"><small>Tu talla</small><b>' + lbl + '</b></div></div>' +
        '<p>Contorno ' + fm(c, 1) + ' mm. Entre dos tallas, elige la mayor.' + rare + '</p>' +
        '<a class="btn btn--gold" target="_blank" rel="noopener" href="' + wa(msg) + '">Confirmar mi talla con un asesor</a>';
      chart();
    }
    function ring() {
      var v = num(inp.value);
      if (!v) { cur = null; hint(res, 'Escribe tu medida para ver tu talla.'); chart(); return; }
      var d = mode === 'c' ? v / Math.PI : v;
      if (d < 12 || d > 24) { res.innerHTML = '<span class="tl__warn">Esa medida no parece correcta. Revísala en milímetros (mm).</span>'; return; }
      show(Math.round(((d - 11.63) / 0.8128) * 2) / 2, mode);
    }
    inp.addEventListener('input', ring);
    $$('.tl__segb', root).forEach(function (b) {
      b.addEventListener('click', function () {
        mode = b.getAttribute('data-mode');
        $$('.tl__segb', root).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        lab.textContent = mode === 'c' ? 'Contorno del dedo' : 'Diámetro interior del anillo';
        inp.placeholder = mode === 'c' ? '54' : '17,3';
        ring();
      });
    });
    chartEl.addEventListener('click', function (e) {
      var b = e.target.closest('.tl__row'); if (!b) return;
      show(+b.getAttribute('data-s'), 't');
      res.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    $('#tl-half').addEventListener('click', function () { half = !half; this.setAttribute('aria-pressed', half); chart(); });
    chart();

    /* Pulseras: muñeca + holgura */
    var bi = $('#tl-br-in'), br = $('#tl-br-res'), bc = $('#tl-br-chart');
    function brShow(w) {
      var rec = Math.round((w + 2) * 2) / 2; (window.AV_TALLA = window.AV_TALLA || {}).pulsera = rec;
      var msg = 'Mi muñeca mide ' + fm(w, 1) + ' cm y el largo de pulsera recomendado es de ' + fm(rec, 1) + ' cm. ¿Podrían confirmármelo?';
      br.innerHTML = '<div class="tl__big"><small>Largo recomendado</small><b>' + fm(rec, 1) + ' cm</b></div>' +
        '<div class="tl__tri"><div><small>Ajustada</small><b>' + fm(w + 1.5, 1) + '</b></div><div class="rec"><small>Cómoda</small><b>' + fm(w + 2, 1) + '</b></div><div><small>Holgada</small><b>' + fm(w + 3, 1) + '</b></div></div>' +
        '<a class="btn btn--gold" target="_blank" rel="noopener" href="' + wa(msg) + '">Confirmar con un asesor</a>';
    }
    var bh = '<div class="tl__rh"><span>Tu muñeca</span><span>Pulsera cómoda</span></div>';
    for (var m = 13; m <= 19; m++) bh += '<button type="button" class="tl__row" data-w="' + m + '"><span class="tl__sz"><b>' + m + ' cm</b></span><span>' + fm(m + 2, 1) + ' cm</span></button>';
    bc.innerHTML = bh;
    bc.addEventListener('click', function (e) {
      var b = e.target.closest('.tl__row'); if (!b) return;
      var w = +b.getAttribute('data-w'); bi.value = w; brShow(w);
      $$('.tl__row', bc).forEach(function (x) { x.classList.toggle('is-hit', x === b); });
      br.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    bi.addEventListener('input', function () {
      var w = num(bi.value);
      $$('.tl__row', bc).forEach(function (x) { x.classList.remove('is-hit'); });
      if (!w) { hint(br, 'Escribe tu medida para ver el largo ideal.'); return; }
      if (w < 10 || w > 25) { br.innerHTML = '<span class="tl__warn">Esa medida no parece correcta. Revísala en centímetros (cm).</span>'; return; }
      brShow(w);
    });

    /* Cadenas: dibujo + largos */
    var lens = $$('.tl__len', root), arcs = $$('.tl__arc', root);
    function pick(l) {
      lens.forEach(function (x) { x.classList.toggle('is-on', x.getAttribute('data-l') === l); });
      arcs.forEach(function (x) { x.classList.toggle('is-on', x.getAttribute('data-l') === l); });
    }
    lens.forEach(function (b) {
      ['click', 'mouseenter', 'focus'].forEach(function (ev) { b.addEventListener(ev, function () { pick(b.getAttribute('data-l')); }); });
    });
    pick('45');
  })();

  renderGrid(false);
  var h = decodeURIComponent(location.hash.replace('#', ''));
  JOYAS.forEach(function (j, i) { if (j.ref === h) setTimeout(function () { openQV(i, null); }, 600); });
})();
