/* OPCIONAL · Conecta el asesor a una IA real (Claude) sin exponer tu clave.
   GitHub Pages no puede guardar claves secretas, por eso se usa un "Worker" gratuito de Cloudflare:

   1) Crea una cuenta en cloudflare.com → Workers & Pages → Create Worker → pega este archivo.
   2) En Settings → Variables: agrega el secreto  ANTHROPIC_API_KEY  (tu clave de console.anthropic.com).
   3) Cambia ALLOWED_ORIGIN por la dirección de tu página (ej. https://tuusuario.github.io).
   4) Copia la URL del Worker y pégala en js/datos.js →  asesorApi: 'https://tu-worker.workers.dev'
   (Sin asesorApi el asesor funciona igual, solo con los datos de la página.)
   NOTA: este archivo no se pudo probar desde aquí; pruébalo antes de publicarlo. */
const ALLOWED_ORIGIN = 'https://TU-USUARIO.github.io';
const MODEL = 'claude-haiku-5-5';

const SISTEMA = `Eres el asesor virtual de la joyería Aura Verde (oro y esmeraldas, hecho a mano). Hablas en español, cálido, breve y profesional (máx. 4 frases).
Usa SOLO la información del catálogo que recibes. NUNCA inventes precios, quilates, garantías, envíos, pagos, horarios, descuentos ni disponibilidad.
Si te piden algo que no sabes con certeza (o quieren hablar con una persona, personalizar una pieza, garantía, envíos, pagos, stock), responde corto y marca derivar=true para pasar a WhatsApp.
Responde SIEMPRE en JSON puro: {"respuesta":"...","derivar":true|false}`;

export default {
  async fetch(req, env) {
    const cors = { 'Access-Control-Allow-Origin': ALLOWED_ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return new Response('Método no permitido', { status: 405, headers: cors });
    try {
      const { mensajes = [], catalogo = [] } = await req.json();
      const msgs = mensajes.slice(-8).map(m => ({ role: m.rol === 'usuario' ? 'user' : 'assistant', content: String(m.texto).slice(0, 500) }));
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({ model: MODEL, max_tokens: 400, system: SISTEMA + '\n\nCATÁLOGO:\n' + JSON.stringify(catalogo).slice(0, 12000), messages: msgs })
      });
      const d = await r.json();
      const txt = (d.content && d.content[0] && d.content[0].text) || '';
      let out; try { out = JSON.parse(txt.replace(/^```json|```$/g, '').trim()); } catch (e) { out = { respuesta: txt, derivar: false }; }
      return new Response(JSON.stringify(out), { headers: { ...cors, 'Content-Type': 'application/json' } });
    } catch (e) {
      return new Response(JSON.stringify({ error: 'fallo' }), { status: 500, headers: cors });
    }
  }
};
