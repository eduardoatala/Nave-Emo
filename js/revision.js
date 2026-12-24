/**
 * Comentarios de la version de revision.
 *
 * La psicologa usa la app y anota dudas y ajustes desde cualquier pantalla. Cada
 * comentario guarda el contexto en que se escribio (pantalla, proceso, paso y
 * nivel), asi no tiene que explicar donde estaba. Despues los envia como texto
 * (WhatsApp, mail) y el equipo los pasa al catalogo o al plan.
 *
 * Funciones puras: no tocan el DOM ni el almacenamiento (eso lo hace app.js).
 */

/** Tipos de comentario, en el orden en que se ofrecen. */
export const TIPOS_COMENTARIO = {
  duda: 'Duda',
  forma: 'Ajuste de forma',
  estructura: 'Ajuste estructural'
};

/** Nombre visible de cada pantalla de la app. */
const PANTALLAS = {
  inicio: 'Ahora',
  historial: 'Historial',
  catalogo: 'Catálogo',
  revision: 'Revisión',
  resultado: 'Resultado de una sesión',
  sesion: 'Sesión en curso'
};

/**
 * Arma el contexto de un comentario a partir del estado de la app.
 * @param {object} st estado de navegacion de app.js
 * @param {object} cat catalogo vigente
 * @param {string} [procesoId] proceso elegido a mano (boton "Comentar este proceso")
 * @returns {object} {pantalla, version, proceso?, paso?, pasos?, tipoPaso?, nivel?}
 */
export function contextoDe(st, cat, procesoId) {
  const pantalla = st.ses ? 'sesion' : st.vista;
  const ctx = {pantalla, version: cat.version};
  const id = procesoId || st.ses?.proceso || (pantalla === 'resultado' ? st.res?.proceso : null);
  const p = id ? cat.procesos.find(x => x.id === id) : null;
  if (p) ctx.proceso = {id: p.id, numero: p.numero, nombre: p.nombre};
  if (st.ses && p && !procesoId) {
    ctx.paso = st.ses.paso + 1;
    ctx.pasos = p.pasos.length;
    ctx.tipoPaso = st.ses.discontinuar ? 'discontinuar' : p.pasos[st.ses.paso]?.tipo;
  }
  const nivel = st.ses ? st.ses.actual : st.nivel;
  if (nivel && pantalla !== 'catalogo' && pantalla !== 'revision') ctx.nivel = nivel;
  return ctx;
}

/**
 * Describe en una linea donde se escribio el comentario.
 * Ej.: "Sesión en curso · #1 Un torrente de apreciación · paso 2 de 5 (lista) · nivel 8".
 * @param {object} ctx contexto guardado con el comentario
 */
export function dondeTexto(ctx) {
  const partes = [PANTALLAS[ctx.pantalla] || ctx.pantalla];
  if (ctx.proceso) partes.push(`#${ctx.proceso.numero} ${ctx.proceso.nombre}`);
  if (ctx.paso) partes.push(`paso ${ctx.paso} de ${ctx.pasos}${ctx.tipoPaso ? ` (${ctx.tipoPaso})` : ''}`);
  if (ctx.nivel) partes.push(`nivel ${ctx.nivel}`);
  return partes.join(' · ');
}

/**
 * Crea un comentario nuevo. Lanza un error con mensaje claro si falta el texto
 * o el tipo no existe.
 * @param {{tipo: string, texto: string, contexto: object, fecha: string, id?: number}} datos
 */
export function nuevoComentario({tipo, texto, contexto, fecha, id = Date.now()}) {
  if (!TIPOS_COMENTARIO[tipo]) throw new Error('Elegí el tipo de comentario.');
  const t = String(texto ?? '').trim();
  if (!t) throw new Error('Escribí el comentario antes de guardarlo.');
  return {id, fecha, tipo, texto: t, contexto, enviado: null};
}

/**
 * Texto para enviar por WhatsApp o mail.
 * @param {object[]} comentarios los que se envian, en orden cronologico
 * @param {number} version version del catalogo vigente
 * @returns {string}
 */
export function textoParaEnviar(comentarios, version) {
  const encabezado = `Comentarios de revisión · Navegador Emocional (catálogo v${version}) · ${comentarios.length} comentario${comentarios.length === 1 ? '' : 's'}`;
  const cuerpo = comentarios.map((c, i) =>
    `${i + 1}. [${TIPOS_COMENTARIO[c.tipo] || c.tipo}] ${c.fecha}\nDónde: ${dondeTexto(c.contexto)}\n${c.texto}`);
  return [encabezado, ...cuerpo].join('\n\n');
}
