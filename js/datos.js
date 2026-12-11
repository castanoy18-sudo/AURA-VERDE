/* =====================================================
   edición de la tienda
   1. datos: WhatsApp y mensajes
   2. categorías
   3. joyas por sección: fotos, nombres y precios
   ===================================================== */

/* etiquetas (copia y pega en tag: '...' de cada joya, o '' para ninguna)
   'Nuevo'
   'Agotado'
   'Oferta'
   'Últimas unidades'
   'Más vendido'
   'Por encargo'
   'Reservado'
   'Edición limitada'
   Escríbelas igual, con mayúscula y tilde. */

/* 1. datos
   whatsapp: indicativo + número, sin + ni espacios (ej. 573001234567) */
var CONFIG = {
  marca: 'Aura Verde',
  whatsapp: '570000000000',
  anuncios: ['Asesoría personalizada por WhatsApp', 'Oro y esmeraldas seleccionados', 'Piezas hechas a mano'],
  frases: ['Joyería en oro y esmeraldas', 'Hecho a mano', 'Asesoría por WhatsApp'],
  mensajes: {
    joya: 'Hola {marca} ✨ Me interesa la pieza *{nombre}* (ref. {ref}).\n¿Me pueden dar más detalles? Precio, tallas o medidas y disponibilidad. ¡Gracias!',
    general: 'Hola {marca} ✨ Quisiera más información sobre sus joyas.',
    sizes: 'Hola {marca}, ¿me ayudan a saber mi talla de anillo?',
    care: 'Hola {marca}, quisiera información sobre la garantía y el cuidado de las joyas.'
  }
};

/* 2. categorías */
var CATEGORIAS = [
  { grupo: 'Tipo de joya', nombre: 'Anillos',       sub: 'Alianzas y solitarios',     campo: 'cat', valor: 'Anillos',  arte: 'ring' },
  { grupo: 'Tipo de joya', nombre: 'Collares',      sub: 'Cadenas y gargantillas',    campo: 'cat', valor: 'Collares', arte: 'necklace' },
  { grupo: 'Tipo de joya', nombre: 'Aretes',        sub: 'Argollas y topos',   campo: 'cat', valor: 'Aretes',   arte: 'earring' },
  { grupo: 'Tipo de joya', nombre: 'Pulseras',      sub: 'Esclavas y tenis',  campo: 'cat', valor: 'Pulseras', arte: 'bracelet' },
  { grupo: 'Tipo de joya', nombre: 'Dijes',         sub: 'Medallas y colgantes',        campo: 'cat', valor: 'Dijes',    arte: 'pendant' }
];

/* 3. joyas, separadas por sección

   foto: la imagen se enlaza sola con el nombre de la joya. Si el nombre es
   'Anillo esmeralda', guarda la imagen en la carpeta "fotos" como
   "Anillo esmeralda.jpg" (también sirve png, jpeg o webp). Si cambias el
   nombre de la joya, cambia el nombre del archivo igual.
   Para una foto con otro nombre, o para varias fotos, agrega al bloque de la
   joya: fotos: ['nombre-1', 'nombre-2'] (sin extensión).

   nueva joya: copia un bloque de la misma sección, pégalo al final de la
   lista (antes del cierre ]; ) y sepáralo con coma.

   precio: '$ 250.000'  ('' = precio a consultar)
   tag: 'Nuevo', 'Agotado', 'Oferta', 'Últimas unidades', 'Más vendido',
        'Por encargo', 'Reservado', 'Edición limitada' o '' para ninguna */


/* ---------- anillos ---------- */
var anillos = [
  { ref: 'AN-001', nombre: 'Joya 1', precio: '$ 000.000', tag: 'Nuevo',
    metal: 'Oro de prueba', piedra: 'Diamante', desc: 'Descripción de prueba',
    specs: { 'Metal': 'Oro de prueba', 'Piedra': 'Diamante 0,30 ct', 'Tallas': '5 a 9' } },

  { ref: 'AN-002', nombre: 'Joya 2', precio: '$ 000.000', tag: '',
    metal: 'Oro de prueba', piedra: 'Diamante', desc: 'Descripción de prueba',
    specs: { 'Metal': 'Oro de prueba', 'Piedra': 'Pavé de diamantes', 'Tallas': '5 a 10' } },

  { ref: 'AN-003', nombre: 'Joya 3', precio: '$ 000.000', tag: '',
    metal: 'Oro de prueba', piedra: '', desc: 'Descripción de prueba',
    specs: { 'Metal': 'Oro de prueba', 'Ancho': '3 mm / 4 mm', 'Ajuste': 'Confort' } }
];


/* ---------- collares ---------- */
var collares = [
  { ref: 'CO-001', nombre: 'Joya 4', precio: '$ 000.000', tag: 'Nuevo',
    metal: 'Oro de prueba', piedra: '', desc: 'Descripción de prueba',
    specs: { 'Metal': 'Oro de prueba', 'Largo': '45 cm', 'Cierre': 'Mosquetón' } },

  { ref: 'CO-002', nombre: 'Joya 5', precio: '$ 000.000', tag: '',
    metal: 'Oro de prueba', piedra: 'Diamante', desc: 'Descripción de prueba',
    specs: { 'Metal': 'Oro de prueba', 'Piedra': 'Diamantes', 'Largo': '42 cm' } }
];


/* ---------- aretes ---------- */
var aretes = [
  { ref: 'AR-001', nombre: 'Joya 6', precio: '$ 000.000', tag: '',
    metal: 'Oro de prueba', piedra: 'Citrino', desc: 'Descripción de prueba',
    specs: { 'Metal': 'Oro de prueba', 'Piedra': 'Citrino', 'Largo': '3 cm', 'Cierre': 'Gancho francés' } },

  { ref: 'AR-002', nombre: 'Joya 7', precio: '$ 000.000', tag: '',
    metal: 'Oro de prueba', piedra: '', desc: 'Descripción de prueba',
    specs: { 'Metal': 'Oro de prueba', 'Diámetro': '18 mm', 'Cierre': 'Bisagra' } },

  { ref: 'AR-003', nombre: 'Joya 8', precio: '$ 000.000', tag: '',
    metal: 'Oro de prueba', piedra: 'Diamante', desc: 'Descripción de prueba',
    specs: { 'Metal': 'Oro de prueba', 'Piedra': 'Diamante 0,10 ct c/u', 'Cierre': 'Presión' } }
];


/* ---------- pulseras ---------- */
var pulseras = [
  { ref: 'PU-001', nombre: 'Joya 9', precio: '$ 000.000', tag: '',
    metal: 'Oro de prueba', piedra: '', desc: 'Descripción de prueba',
    specs: { 'Metal': 'Oro de prueba', 'Medida': 'S / M / L', 'Acabado': 'Pulido' } },

  { ref: 'PU-002', nombre: 'Joya 10', precio: '$ 000.000', tag: 'Nuevo',
    metal: 'Oro de prueba', piedra: 'Diamante', desc: 'Descripción de prueba',
    specs: { 'Metal': 'Oro de prueba', 'Piedra': 'Diamantes', 'Largo': '17 / 18 cm' } }
];


/* ---------- dijes ---------- */
var dijes = [
  { ref: 'DI-001', nombre: 'Joya 11', precio: '$ 000.000', tag: '',
    metal: 'Oro de prueba', piedra: '', desc: 'Descripción de prueba',
    specs: { 'Metal': 'Oro de prueba', 'Diámetro': '15 mm', 'Acabado': 'Pulido brillante' } }
];


/* unión de secciones (si agregas una sección nueva, inclúyela aquí) */
var JOYAS = [];
[
  ['Anillos',   'ring',     anillos],
  ['Collares',  'necklace', collares],
  ['Aretes',    'earring',  aretes],
  ['Pulseras',  'bracelet', pulseras],
  ['Dijes',     'pendant',  dijes]
].forEach(function (s) {
  s[2].forEach(function (j) { j.cat = s[0]; j.arte = s[1]; JOYAS.push(j); });
});

/* rutas de las fotos: sin fotos definidas se usa fotos/<nombre de la joya>.jpg */
JOYAS.forEach(function (j) {
  j.fotos = (j.fotos || []).map(function (f) {
    if (!/^(fotos\/|https?:|data:)/i.test(f)) f = 'fotos/' + f;
    if (!/\.[a-z0-9]{3,4}$/i.test(f)) f += '.jpg';
    return f;
  });
  if (!j.fotos.length) j.fotos = ['fotos/' + j.nombre + '.jpg'];
});

/* Si no es .jpg, prueba otras extensiones. Si no hay foto, muestra el laurel. */
document.addEventListener('error', function (e) {
  var img = e.target;
  if (img.tagName !== 'IMG') return;
  var ruta = img.getAttribute('src') || '';
  if (ruta.indexOf('fotos/') !== 0) return;
  var tipos = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG'];
  var partes = ruta.split('.');
  var siguiente = tipos[tipos.indexOf(partes.pop()) + 1];
  if (siguiente) { img.src = partes.join('.') + '.' + siguiente; return; }
  var vacio = document.createElement('span');
  vacio.className = 'sin-foto';
  img.replaceWith(vacio);
}, true);
