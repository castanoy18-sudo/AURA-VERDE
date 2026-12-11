/* Aqui edito:  WhatsApp, categorías y joyas.
   Etiquetas válidas (tag): Nuevo, Agotado, Oferta, Últimas unidades, Más vendido,
   Por encargo, Reservado, Edición limitada, o '' para ninguna. */

/* WhatsApp: (ej. 573001234567) */
var CONFIG = {
  marca: 'Aura Verde',
  whatsapp: '570000000000',
  sitio: '',     /* Dirección pública de la página, ej. 'https://tuusuario.github.io/tu-repo/'. Se usa al copiar el enlace de una joya. */
  anuncios: ['Asesoría personalizada por WhatsApp', 'Oro y Esmeraldas Seleccionados', 'Piezas hechas a mano'],
  frases: ['Joyería en oro y esmeraldas', 'Hecho a mano', 'Asesoría por WhatsApp'],
  asesorApi: '', /* Opcional: URL de tu servidor de IA (ver extras/worker-asesor.js). Vacío = el asesor usa solo los datos de la página. */
  horario: '',   /* Ej.: 'Lun a Sáb · 9:00 a. m. a 6:00 p. m.' (si lo dejas vacío no se muestra) */
  mensajes: {   /* {saludo} = Buenos días / tardes / noches según la hora */
    joya: '{saludo}, {marca}.\nMe interesa la siguiente pieza:\n\n*{nombre}*\nReferencia: {ref}\n\n¿Podrían confirmarme precio, medidas y disponibilidad? Gracias de antemano.',
    general: '{saludo}, {marca}.\nQuisiera recibir asesoría sobre sus joyas. Gracias.',
    sizes: '{saludo}, {marca}.\nQuisiera orientación para elegir la talla correcta. Gracias.',
    care: '{saludo}, {marca}.\nQuisiera conocer la garantía y los cuidados de sus joyas. Gracias.'
  }
};

/* Categorías */
var CATEGORIAS = [
  { grupo: 'Tipo de joya', nombre: 'Anillos',       sub: 'Alianzas y solitarios',     campo: 'cat', valor: 'Anillos',  arte: 'ring' },
  { grupo: 'Tipo de joya', nombre: 'Collares',      sub: 'Cadenas y gargantillas',    campo: 'cat', valor: 'Collares', arte: 'necklace' },
  { grupo: 'Tipo de joya', nombre: 'Aretes',        sub: 'Argollas y topos',   campo: 'cat', valor: 'Aretes',   arte: 'earring' },
  { grupo: 'Tipo de joya', nombre: 'Pulseras',      sub: 'Esclavas y tenis',  campo: 'cat', valor: 'Pulseras', arte: 'bracelet' },
  { grupo: 'Tipo de joya', nombre: 'Dijes',         sub: 'Medallas y colgantes',        campo: 'cat', valor: 'Dijes',    arte: 'pendant' }
];

/* Joyas

   FOTOS (se guardan en la carpeta fotos/)
   ----------------------------------------
   · Una sola foto: ponle el mismo nombre de la joya y listo, no hay que escribir nada.
       nombre: 'Joya 1'  ->  fotos/Joya 1.jpg

   · Foto que cambia al pasar el mouse: agrega la línea  fotos: [...]  dentro del bloque de la joya.
       fotos: ['joya1-frente', 'joya1-lado'],
         - la 1ª es la que se ve normal
         - la 2ª aparece al pasar el mouse, y al quitarlo vuelve la 1ª
         - los nombres van sin extensión (sirven jpg, png o webp)
         - si pones más de 2, las demás salen al abrir la joya

   Nueva joya: copia un bloque, pégalo al final de su lista y sepáralo con coma.
   precio: '' = precio a consultar. */

/* ---------- anillos ---------- */
var anillos = [
  /* Ejemplo con 2 fotos (la línea va después de nombre):
     { ref: 'AN-001', nombre: 'Joya 1', fotos: ['joya1-frente', 'joya1-lado'], precio: '$ 000.000', ... } */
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


/* una sección nueva, va  aquí */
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

/* Sin fotos definidas se usa fotos/<nombre>.jpg */
JOYAS.forEach(function (j) {
  j.fotos = (j.fotos || []).map(function (f) {
    if (!/^(fotos\/|https?:|data:)/i.test(f)) f = 'fotos/' + f;
    if (!/\.[a-z0-9]{3,4}$/i.test(f)) f += '.jpg';
    return f;
  });
  if (!j.fotos.length) j.fotos = ['fotos/' + j.nombre + '.jpg'];
});

/*si no hay foto = laurel */
document.addEventListener('error', function (e) {
  var img = e.target;
  if (img.tagName !== 'IMG') return;
  var ruta = img.getAttribute('src') || '';
  if (ruta.indexOf('fotos/') !== 0) return;
  var tipos = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG'];
  var partes = ruta.split('.');
  var siguiente = tipos[tipos.indexOf(partes.pop()) + 1];
  if (siguiente) { img.src = partes.join('.') + '.' + siguiente; return; }
  if (img.matches('.pcard__media img + img')) { img.remove(); return; }  /* 2ª foto que no existe: se ignora */
  var vacio = document.createElement('span');
  vacio.className = 'sin-foto';
  img.replaceWith(vacio);
}, true);
