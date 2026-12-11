/* Acordeones solo para móvil (≤760px): tabla de tallas, cómo pedir y por qué comprar.
   En escritorio todo se ve abierto como siempre. */
(function () {
  'use strict';
  var mq = window.matchMedia('(max-width: 760px)');

  /* --- Tabla de tallas / largos --- */
  var accs = [].slice.call(document.querySelectorAll('[data-acc]'));
  function syncAcc() {
    accs.forEach(function (a) {
      var b = a.querySelector('[data-acc-btn]'); if (!b) return;
      if (mq.matches) { b.removeAttribute('tabindex'); b.setAttribute('aria-expanded', a.classList.contains('is-open')); }
      else { b.setAttribute('tabindex', '-1'); b.removeAttribute('aria-expanded'); }
    });
  }
  accs.forEach(function (a) {
    var b = a.querySelector('[data-acc-btn]'); if (!b) return;
    b.addEventListener('click', function () {
      if (!mq.matches) return;
      a.classList.toggle('is-open');
      b.setAttribute('aria-expanded', a.classList.contains('is-open'));
    });
  });

  /* --- Cómo pedir / Por qué comprar: cada tarjeta es un acordeón --- */
  var groups = [].slice.call(document.querySelectorAll('[data-accgroup]'));
  function items(g) { return [].slice.call(g.children); }
  function toggle(g, it) {
    var open = !it.classList.contains('is-open');
    items(g).forEach(function (x) { x.classList.remove('is-open'); x.setAttribute('aria-expanded', 'false'); });
    if (open) { it.classList.add('is-open'); it.setAttribute('aria-expanded', 'true'); }
  }
  groups.forEach(function (g) {
    g.addEventListener('click', function (e) {
      if (!mq.matches) return;
      var it = e.target.closest('.step, .stat'); if (it && g.contains(it)) toggle(g, it);
    });
    g.addEventListener('keydown', function (e) {
      if (!mq.matches || (e.key !== 'Enter' && e.key !== ' ')) return;
      var it = e.target.closest('.step, .stat'); if (!it || it !== e.target) return;
      e.preventDefault(); toggle(g, it);
    });
  });
  function syncGroups() {
    groups.forEach(function (g) {
      items(g).forEach(function (it) {
        if (mq.matches) { it.setAttribute('role', 'button'); it.setAttribute('tabindex', '0'); it.setAttribute('aria-expanded', it.classList.contains('is-open')); }
        else { it.removeAttribute('role'); it.removeAttribute('tabindex'); it.removeAttribute('aria-expanded'); }
      });
    });
  }

  function sync() { syncAcc(); syncGroups(); }
  sync();
  (mq.addEventListener ? mq.addEventListener('change', sync) : mq.addListener(sync));
})();
