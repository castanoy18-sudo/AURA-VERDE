/* Asesor virtual de Aura Verde.
   - Responde con los datos reales de la página (catálogo, tallas, cómo pedir).
   - Si no sabe algo con certeza, NO lo inventa: te conecta con una persona por WhatsApp
     con la consulta ya escrita.
   - Opcional: si pones CONFIG.asesorApi (ver extras/worker-asesor.js) usa una IA real y,
     si falla, sigue funcionando con el motor local. */
(function () {
  'use strict';
  if (window.AuraAsesor) return;

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function saludo() { var h = new Date().getHours(); return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; }
  function waURL(text) { return 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(text); }
  function waMsg(q) {
    return saludo() + ', ' + CONFIG.marca + '.\nHablé con el asesor virtual de la página' +
      (q ? ' y tengo esta consulta:\n\n«' + q + '»' : ' y quisiera hablar con una persona') + '\n\nGracias.';
  }
  function precioReal(j) { var p = String(j.precio || ''); return /[1-9]/.test(p) ? p : ''; }
  var WA_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#i-wa"/></svg>';

  var panel, log, form, input, fab, started = false, busy = false, misses = 0, hist = [];

  /* ---------- interfaz ---------- */
  function build() {
    panel = document.createElement('section');
    panel.className = 'aa';
    panel.id = 'aa';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Asesor virtual');
    panel.setAttribute('aria-hidden', 'true');
    panel.innerHTML =
      '<header class="aa__head">' +
        '<span class="crown" aria-hidden="true"></span>' +
        '<div class="aa__ttl"><b>Asesor Aura Verde</b><small><i></i>Asistente virtual · responde al instante</small></div>' +
        '<button class="aa__x" type="button" aria-label="Cerrar asesor"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '</header>' +
      '<div class="aa__log" role="log" aria-live="polite"></div>' +
      '<form class="aa__form" autocomplete="off">' +
        '<input class="aa__in" type="text" inputmode="text" enterkeyhint="send" maxlength="240" placeholder="Escribe tu pregunta…" aria-label="Escribe tu pregunta">' +
        '<button class="aa__send" type="submit" aria-label="Enviar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 12l16-8-6 16-3-7z"/></svg></button>' +
      '</form>' +
      '<p class="aa__note">Si no sé algo con certeza, te paso con una persona del equipo.</p>';
    document.body.appendChild(panel);
    log = $('.aa__log', panel); form = $('.aa__form', panel); input = $('.aa__in', panel);

    $('.aa__x', panel).addEventListener('click', close);
    form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value.trim(); if (v) { input.value = ''; send(v); } });
    panel.addEventListener('click', function (e) {
      var c = e.target.closest('[data-aa-q]');
      if (c) { send(c.getAttribute('data-aa-label') || c.textContent, c.getAttribute('data-aa-q')); return; }
      var o = e.target.closest('[data-aa-open]');
      if (o) { openJoya(o.getAttribute('data-aa-open')); return; }
      var k = e.target.closest('[data-aa-cat]');
      if (k) { openCat(k.getAttribute('data-aa-cat')); return; }
      var g = e.target.closest('[data-aa-go]');
      if (g) { goTo(g.getAttribute('data-aa-go')); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('is-open')) { close(); if (fab) fab.focus(); } });
  }

  function scrollDown() { log.scrollTo({ top: log.scrollHeight, behavior: 'smooth' }); }
  function addUser(t) {
    var d = document.createElement('div'); d.className = 'aa__m aa__m--u'; d.textContent = t; log.appendChild(d); scrollDown();
  }
  function addBot(html, chips) {
    var d = document.createElement('div'); d.className = 'aa__m aa__m--b'; d.innerHTML = html;
    if (chips && chips.length) {
      var w = document.createElement('div'); w.className = 'aa__chips';
      w.innerHTML = chips.map(function (c) { return '<button type="button" data-aa-q="' + esc(c[1]) + '" data-aa-label="' + esc(c[0]) + '">' + esc(c[0]) + '</button>'; }).join('');
      d.appendChild(w);
    }
    log.appendChild(d); scrollDown();
  }
  function typing() {
    var d = document.createElement('div'); d.className = 'aa__m aa__m--b aa__typing'; d.innerHTML = '<i></i><i></i><i></i>'; d.setAttribute('aria-label', 'Escribiendo'); log.appendChild(d); scrollDown(); return d;
  }

  var MENU = [['Ver colecciones', 'colecciones'], ['Guía de tallas', 'tallas'], ['Cómo pedir', 'como pedir'], ['Hablar con una persona', 'asesor']];

  function waBtn(q, label) {
    return '<a class="aa__wa" href="' + esc(waURL(waMsg(q))) + '" target="_blank" rel="noopener">' + WA_ICON + '<span>' + esc(label || 'Continuar por WhatsApp') + '</span></a>';
  }
  function handoff(q, intro) {
    return { html: '<p>' + intro + '</p>' + waBtn(q), chips: [['Volver al menú', 'menu']] };
  }

  /* ---------- tarjetas de joyas ---------- */
  function cardHTML(j) {
    var p = precioReal(j), det = [j.metal, j.piedra].filter(Boolean).join(' · ');
    return '<div class="aa__card">' +
      '<div class="aa__img"><img src="' + esc(j.fotos[0]) + '" alt="' + esc(j.nombre) + '" loading="lazy" decoding="async"></div>' +
      '<div class="aa__cb"><b>' + esc(j.nombre) + '</b><small>' + esc(j.ref) + (det ? ' · ' + esc(det) : '') + '</small>' + (p ? '<span>' + esc(p) + '</span>' : '<span class="aa__consul">Precio a consultar</span>') + '</div>' +
      '<button type="button" data-aa-open="' + esc(j.ref) + '">Ver</button></div>';
  }
  function findJoya(t) {
    var r = null;
    JOYAS.forEach(function (j) {
      var n = norm(j.nombre), ref = norm(j.ref);
      if (new RegExp('\\b' + n.replace(/\s/g, '\\s') + '\\b').test(t) || (ref && new RegExp('\\b' + ref.replace(/\s/g, '\\s*') + '\\b').test(t))) r = j;
    });
    return r;
  }

  /* ---------- acciones sobre la página ---------- */
  function closeIfSmall() { close(); }
  function openCat(cat) {
    closeIfSmall();
    var a = document.createElement('a');
    a.setAttribute('data-campo', 'cat'); a.setAttribute('data-valor', cat); a.setAttribute('data-label', cat); a.href = '#catalogo'; a.style.display = 'none';
    document.body.appendChild(a); a.click(); a.remove();
  }
  function openJoya(ref) {
    closeIfSmall();
    var j = JOYAS.filter(function (x) { return x.ref === ref; })[0];
    var card = document.querySelector('.pcard[data-ref="' + ref + '"]');
    if (card) { card.click(); return; }
    if (j) {
      openCat(j.cat);
      setTimeout(function () { var c = document.querySelector('.pcard[data-ref="' + ref + '"]'); if (c) c.click(); }, 800);
    }
  }
  function goTo(id) { closeIfSmall(); var el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth' }); }

  /* ---------- motor de respuestas (local) ---------- */
  var CATS = [
    ['Anillos', /\b(anillo|anillos|alianza|alianzas|solitario|solitarios|argolla de matrimonio|sortija)\b/],
    ['Collares', /\b(collar|collares|cadena|cadenas|gargantilla|gargantillas)\b/],
    ['Aretes', /\b(arete|aretes|zarcillo|zarcillos|topo|topos|pendientes|candonga)\b/],
    ['Pulseras', /\b(pulsera|pulseras|esclava|esclavas|brazalete|brazaletes|tenis)\b/],
    ['Dijes', /\b(dije|dijes|medalla|medallas|colgante|colgantes)\b/]
  ];

  function reply(q) {
    var t = norm(q), words = t.split(' ').length;

    if (t === 'menu') return { html: '<p>Claro. ¿Qué te gustaría saber?</p>', chips: MENU };

    /* pide hablar con una persona */
    if (/\b(asesor|asesora|persona|humano|agente|whatsapp|wasap|llamar|llamada|contactar|comunicar|hablar con)\b/.test(t) && !/\b(como (pedir|pido|compro|comprar)|talla)\b/.test(t))
      return { html: '<p>Con gusto. Una persona del equipo te atiende directamente por WhatsApp.</p>' + waBtn(''), chips: [['Volver al menú', 'menu']] };

    /* saludo / gracias */
    if (words <= 4 && /\b(hola|holi|buenas|buenos dias|buen dia|buenas tardes|buenas noches|hey|saludos|que tal)\b/.test(t))
      return { html: '<p>' + saludo() + '. Soy el asesor virtual de ' + esc(CONFIG.marca) + '. Puedo orientarte sobre las joyas, tallas y cómo pedir. ¿En qué te ayudo?</p>', chips: MENU };
    if (words <= 4 && /\b(gracias|muchas gracias|listo|perfecto|vale|ok|chao|adios|hasta luego|excelente)\b/.test(t))
      return { html: '<p>Con mucho gusto. Si necesitas algo más, aquí estoy.</p>', chips: MENU };

    /* una joya concreta */
    var jy = findJoya(t);
    if (jy) {
      var extra = /precio|cuesta|valor|cuanto/.test(t) && !precioReal(jy) ? '<p>El precio exacto lo confirma un asesor junto con la talla y la disponibilidad.</p>' : '';
      return { html: '<p>Esta es la pieza:</p>' + cardHTML(jy) + extra + waBtn('Me interesa ' + jy.nombre + ' (ref. ' + jy.ref + ')', 'Preguntar por esta joya'), chips: [['Volver al menú', 'menu']] };
    }

    /* garantía / cuidado: aún sin política definida en la página */
    if (/\b(garantia|cuidado|cuidados|limpiar|limpieza|mantenimiento|devolucion|devolver|cambio|cambios|arreglo|arreglar|reparacion|reparar)\b/.test(t))
      return handoff(q, 'La garantía y los cuidados te los confirma directamente una persona del equipo, para darte la información exacta.');

    /* personalizado */
    if (/\b(personalizar|personalizado|personalizada|a medida|disenar|diseno|disenan|grabado|grabar|iniciales|encargo|mandar a hacer|hacer una pieza|especial)\b/.test(t))
      return handoff(q, 'Podemos ayudarte a buscar o diseñar la pieza que imaginas. Cuéntale la idea a un asesor y te orienta.');

    /* categorías */
    for (var i = 0; i < CATS.length; i++) {
      if (CATS[i][1].test(t)) {
        var cat = CATS[i][0], lista = JOYAS.filter(function (j) { return j.cat === cat; });
        if (!lista.length) return handoff('Busco ' + cat.toLowerCase(), 'Por ahora no veo ' + cat.toLowerCase() + ' publicados, pero un asesor puede ayudarte a encontrarlos o diseñarlos.');
        var more = lista.length > 3 ? '<button class="aa__link" type="button" data-aa-cat="' + esc(cat) + '">Ver los ' + lista.length + ' en el catálogo</button>' : '<button class="aa__link" type="button" data-aa-cat="' + esc(cat) + '">Ver en el catálogo</button>';
        var pr = /precio|cuesta|valor|cuanto cuesta|costo/.test(t) ? '<p>Los precios exactos los confirma un asesor según la pieza, la talla y la disponibilidad.</p>' : '';
        return { html: '<p>Estas son algunas de nuestras piezas en ' + esc(cat.toLowerCase()) + ':</p>' + lista.slice(0, 3).map(cardHTML).join('') + more + pr, chips: [['Guía de tallas', 'tallas'], ['Hablar con una persona', 'asesor']] };
      }
    }

    if (/\b(catalogo|colecciones|coleccion|que tienen|que venden|que manejan|productos|joyas|ver todo|modelos|opciones)\b/.test(t))
      return { html: '<p>Trabajamos joyería en oro y esmeraldas, hecha a mano. ¿Qué tipo de pieza buscas?</p>' +
        '<div class="aa__chips">' + CATS.map(function (c) { return '<button type="button" data-aa-q="' + c[0].toLowerCase() + '" data-aa-label="' + c[0] + '">' + c[0] + '</button>'; }).join('') + '</div>' };

    /* tallas */
    if (/\b(talla|tallas|medida|medidas|medir|numero|tamano|que talla|largo|ajuste|dedo|muneca)\b/.test(t))
      return { html: '<p>Para el <b>anillo</b>: rodea la base del dedo con un hilo, marca donde se juntan y mide ese largo en mm. Mejor al final del día.</p><p>En la guía de la página puedes convertir esa medida a tu talla.</p><button class="aa__link" type="button" data-aa-go="tallas">Ir a la guía de tallas</button>',
        chips: [['No estoy segura de mi talla', 'asesor'], ['Cómo pedir', 'como pedir']] };

    /* cómo pedir */
    if (/\b(como pedir|como pido|como compro|como comprar|comprar|pedido|pedir|ordenar|hacer un pedido|compra)\b/.test(t))
      return { html: '<p>Pedir es fácil:</p><ol class="aa__ol"><li><b>Elige tu joya</b> en el catálogo.</li><li><b>Escríbenos</b> con “Consultar por WhatsApp”: el chat se abre con el mensaje ya redactado.</li><li><b>Te asesoramos:</b> un asesor confirma precio, talla y disponibilidad.</li></ol>',
        chips: [['Ver colecciones', 'colecciones'], ['Hablar con una persona', 'asesor']] };

    /* hecho a mano */
    if (/\b(hecho a mano|hechas a mano|artesanal|artesanales|fundicion|engaste|pulido|proceso|elaboracion|fabrican)\b/.test(t))
      return { html: '<p>Cada pieza es hecha a mano: fundición, engaste y pulido artesanal, pieza por pieza.</p>', chips: MENU };

    /* materiales */
    if (/\b(oro|esmeralda|esmeraldas|material|materiales|piedra|piedras|diamante|diamantes|metal|quilates|kilates|18k|autentico|autentica|certificado|ley)\b/.test(t))
      return { html: '<p>Trabajamos piezas en oro y esmeraldas. En la ficha de cada joya verás el metal, la piedra y sus medidas.</p><p>Si necesitas un dato exacto (quilates, peso o certificado de una pieza), lo mejor es confirmarlo con un asesor.</p>' + waBtn(q, 'Preguntar a un asesor'),
        chips: [['Ver colecciones', 'colecciones']] };

    /* regalo / recomendación */
    if (/\b(regalo|regalar|recomienda|recomiendas|recomendar|sugerencia|sugieres|aniversario|cumpleanos|novia|esposa|mama|compromiso|matrimonio|boda|pareja)\b/.test(t))
      return { html: '<p>Qué lindo detalle. Cuéntame qué tipo de joya imaginas y te muestro opciones; o si prefieres, un asesor te acompaña a elegir.</p>',
        chips: [['Anillos', 'anillos'], ['Collares', 'collares'], ['Aretes', 'aretes'], ['Pulseras', 'pulseras'], ['Hablar con una persona', 'asesor']] };

    /* cosas que la página no informa: no se inventan */
    if (/\b(envio|envios|enviar|domicilio|entrega|entregan|tiempo|demora|pago|pagos|pagar|tarjeta|transferencia|cuotas|descuento|descuentos|oferta|ofertas|promocion|ubicacion|direccion|donde|tienda|local|ciudad|stock|disponible|disponibilidad|inventario)\b/.test(t))
      return handoff(q, 'Ese dato lo confirma una persona del equipo para no darte información equivocada.');

    /* precio genérico */
    if (/\b(precio|precios|cuesta|cuestan|cuanto cuesta|cuanto vale|cuanto sale|valor|valores|costo|costos|cotizar|cotizacion|barato|economico|presupuesto)\b/.test(t))
      return { html: '<p>El precio depende de la pieza, la talla y la disponibilidad, y te lo confirma un asesor. Dime qué joya te gusta y te lo consulto con una persona.</p>', chips: [['Ver colecciones', 'colecciones'], ['Hablar con una persona', 'asesor']] };

    /* horario */
    if (/\b(horario|horarios|hora|atienden|abren|abierto)\b/.test(t))
      return CONFIG.horario ? { html: '<p>Nuestro horario de atención: ' + esc(CONFIG.horario) + '.</p>', chips: MENU } : handoff(q, 'El horario de atención te lo confirma directamente una persona del equipo.');

    /* no entendí: derivar, sin inventar */
    misses++;
    return handoff(q, misses > 1
      ? 'Prefiero que esto te lo responda una persona del equipo, así recibes la información correcta.'
      : 'Sobre eso no tengo información con certeza y prefiero no inventarla. Una persona del equipo te responde directamente por WhatsApp.');
  }

  /* ---------- IA real opcional ---------- */
  function catalogoCompacto() {
    return JOYAS.map(function (j) { return { ref: j.ref, nombre: j.nombre, categoria: j.cat, metal: j.metal, piedra: j.piedra, precio: precioReal(j), descripcion: j.desc, specs: j.specs }; });
  }
  function askAPI(q) {
    var ctl = ('AbortController' in window) ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 14000);
    return fetch(CONFIG.asesorApi, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl ? ctl.signal : undefined,
      body: JSON.stringify({ marca: CONFIG.marca, mensajes: hist.slice(-8), catalogo: catalogoCompacto() })
    }).then(function (r) { clearTimeout(to); if (!r.ok) throw new Error('http'); return r.json(); })
      .then(function (d) {
        if (!d || !d.respuesta) throw new Error('vacio');
        var html = '<p>' + esc(d.respuesta).replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>') + '</p>';
        if (d.derivar) html += waBtn(q);
        return { html: html, chips: d.derivar ? [['Volver al menú', 'menu']] : null };
      });
  }

  /* ---------- flujo ---------- */
  function send(label, qOverride) {
    if (busy) return;
    var q = qOverride || label;
    addUser(label);
    hist.push({ rol: 'usuario', texto: label });
    busy = true;
    var ty = typing();
    var done = function (r) {
      var delay = Math.min(900, 380 + (r.html.length / 4));
      setTimeout(function () {
        ty.remove(); addBot(r.html, r.chips); busy = false;
        hist.push({ rol: 'asesor', texto: r.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 400) });
      }, CONFIG.asesorApi ? 0 : delay);
    };
    var local = function () { var r; try { r = reply(q); } catch (e) { r = handoff(label, 'Prefiero que esto te lo responda una persona del equipo.'); } done(r); };
    if (CONFIG.asesorApi && /^https?:/.test(CONFIG.asesorApi)) askAPI(label).then(done, local); else local();
  }

  function open() {
    if (!panel) build();
    panel.classList.add('is-open'); panel.setAttribute('aria-hidden', 'false');
    document.body.classList.add('aa-open');
    if (fab) fab.setAttribute('aria-expanded', 'true');
    if (!started) {
      started = true;
      setTimeout(function () {
        addBot('<p>' + saludo() + '. Soy el asesor virtual de ' + esc(CONFIG.marca) + '. Te oriento sobre las joyas, las tallas y cómo pedir. Si no sé algo con certeza, te paso con una persona del equipo por WhatsApp.</p>', MENU);
      }, 250);
    }
    if (window.matchMedia('(hover:hover)').matches) setTimeout(function () { input.focus({ preventScroll: true }); }, 300);
  }
  function close() {
    if (!panel) return;
    panel.classList.remove('is-open'); panel.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('aa-open');
    if (fab) fab.setAttribute('aria-expanded', 'false');
  }
  function toggle() { (panel && panel.classList.contains('is-open')) ? close() : open(); }

  fab = $('.aa__fab');
  window.AuraAsesor = { open: open, close: close, toggle: toggle };
})();
