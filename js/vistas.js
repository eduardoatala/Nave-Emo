/**
 * Vistas: cada funcion devuelve el HTML de una pantalla a partir del estado.
 * No guardan datos ni registran eventos (eso lo hace app.js).
 */
import {esc, color, corto} from './util.js';
import {recomendar, efectividad, nivel22Seguido} from './recomendador.js';
import {renderPaso, ESPECIFICACION_TIPOS} from './motor.js';

/** Cuantas recomendaciones se muestran antes de "Ver todos". */
const VISIBLES = 3;

const AVISO_BIENESTAR = `<div class="card aviso"><b>Antes de seguir.</b> Si esto viene durando o te pesa mucho, no te quedes solo con un ejercicio: hablá con alguien de confianza o con un profesional de salud mental. En una emergencia, llamá al 911.</div>`;

/** Escala completa como botones; attr es el data-atributo de la accion. */
export function escalaHTML(cat, sel, attr) {
  return `<div class="escala">${cat.niveles.map(l => `<button class="niv" style="--c:${color(l.n)}" ${attr}="${l.n}" aria-pressed="${sel === l.n}"><b>${l.n}</b><span>${esc(l.nombre)}</span></button>`).join('')}</div>`;
}

/** Tarjeta de un proceso recomendado. */
function tarjetaProceso({p, ef, f}, accion) {
  const chips = [
    `<span class="chip">#${p.numero} · ${p.min}–${p.max}</span>`,
    `<span class="chip">${p.minutos} min</span>`,
    p.frecuencia ? '<span class="chip">práctica</span>' : '',
    f?.tema ? '<span class="chip ok">para este tema</span>' : '',
    f?.fallo === 'mayor' ? '<span class="chip ok">número mayor</span>' : '',
    ef ? `<span class="chip">te sube ${ef.prom.toFixed(1)} en promedio (${ef.n})</span>` : ''
  ].join('');
  return `<div class="card rec"><h3>${esc(p.nombre)}</h3><div>${esc(p.resumen)}</div>
    ${p.frecuencia ? `<div class="mut small">${esc(p.frecuencia)}</div>` : ''}
    <div>${chips}</div>
    <div class="fila"><button class="pri" ${accion}="${esc(p.id)}">Empezar</button></div></div>`;
}

/** Pantalla principal: tema, escala y recomendaciones. */
export function vInicio(st, d) {
  const n = st.nivel;
  let h = d.aviso ? `<div class="card aviso small">${esc(d.aviso)}</div>` : '';
  h += `<h1>¿Cómo te sentís ahora?</h1>
    <label for="tema">Tema</label>
    <input id="tema" data-tema placeholder="Ej.: el trabajo, la plata, una relación" value="${esc(st.tema)}">
    <p class="mut small">Elegí la emoción que más se parece a lo que sentís sobre ese tema.</p>
    ${escalaHTML(d.cat, n, 'data-nivel')}`;
  if (!n) return h;
  const recs = recomendar(n, {cat: d.cat, sesiones: d.sesiones, tema: st.tema});
  const obj = [n - 1, n - 2, n - 3].filter(x => x >= 1);
  if (n === 22 || nivel22Seguido(d.sesiones)) h += AVISO_BIENESTAR;
  h += `<div class="card meta"><h3>Meta</h3>${obj.length ? `Subir uno a tres escalones: ${obj.map(x => `<b>${esc(corto(d.cat, x))}</b>`).join(', ')}.` : 'Ya estás arriba de todo: mantenelo.'}</div>
    <h2>Procesos para el nivel ${n}</h2>`;
  if (!recs.length) return h + `<p class="mut">No hay procesos cargados para este nivel. Agregalos en Catálogo.</p>`;
  const vis = st.verTodos ? recs : recs.slice(0, VISIBLES);
  h += vis.map(r => tarjetaProceso(r, 'data-empezar')).join('');
  if (recs.length > VISIBLES) h += `<div class="fila"><button data-ver-todos>${st.verTodos ? 'Ver menos' : `Ver los ${recs.length} procesos`}</button></div>`;
  return h;
}

/** Pantalla de un paso de la sesion en curso. */
export function vSesion(st, d) {
  const s = st.ses, p = d.cat.procesos.find(x => x.id === s.proceso), paso = p.pasos[s.paso];
  let h = `<p class="mut small">${esc(st.tema || 'Sin tema')} · empezaste en ${s.inicio} (${esc(corto(d.cat, s.inicio))})${p.frecuencia ? ` · día ${s.dia}` : ''}</p>
    <h1>${esc(p.nombre)}</h1>
    <div class="pasos">${p.pasos.map((_, i) => `<i class="${i <= s.paso ? 'on' : ''}"></i>`).join('')}</div>`;
  if (s.paso === 0 && p.aviso) h += `<div class="card aviso small">${esc(p.aviso)}</div>`;
  h += renderPaso(paso, s, {cat: d.cat});
  h += `<div class="fila">${s.paso > 0 ? '<button data-atras>Atrás</button>' : '<button data-cancelar>Cancelar</button>'}${paso.tipo !== 'reevaluar' ? '<button class="pri" data-sig>Siguiente</button>' : ''}</div>`;
  return h;
}

/** Resultado al terminar una sesion. */
export function vResultado(st, d) {
  const x = st.res, dif = x.inicio - x.fin, p = d.cat.procesos.find(q => q.id === x.proceso);
  const recs = recomendar(x.fin, {cat: d.cat, sesiones: d.sesiones, tema: x.tema}).filter(r => r.p.id !== x.proceso).slice(0, 2);
  return `<h1>${dif > 0 ? `Subiste ${dif} escalón${dif > 1 ? 'es' : ''}` : dif === 0 ? 'Te quedaste en el mismo nivel' : 'Bajaste un poco'}</h1>
    <div class="card"><span class="delta ${dif >= 0 ? 'up' : 'down'}">${x.inicio} → ${x.fin}</span> · ${esc(corto(d.cat, x.fin))}<br>
    <span class="mut small">${esc(p?.nombre || x.proceso)} · ${esc(x.tema || 'Sin tema')}</span></div>
    ${dif <= 0 ? '<p>El libro sugiere, cuando un proceso no ayuda, probar uno de número mayor. Las recomendaciones de abajo ya lo tienen en cuenta.</p>' : ''}
    ${x.fin === 22 || nivel22Seguido(d.sesiones) ? AVISO_BIENESTAR : ''}
    ${recs.length ? `<h2>Para seguir desde ${x.fin}</h2>` + recs.map(r => tarjetaProceso(r, 'data-seguir')).join('') : ''}
    <div class="fila"><button data-vista="inicio">Volver</button><button data-vista="historial">Ver historial</button></div>`;
}

/** Historial: efectividad por proceso y sesiones por tema. */
export function vHistorial(st, d) {
  const s = d.sesiones.slice().reverse();
  if (!s.length) return `<h1>Historial</h1><p class="mut">Todavía no hay sesiones. Cuando termines un proceso aparece acá.</p>`;
  const nombre = id => d.cat.procesos.find(p => p.id === id)?.nombre || id;
  const porProc = d.cat.procesos.map(p => ({p, ef: efectividad(p.id, d.sesiones)})).filter(x => x.ef);
  const max = Math.max(1, ...porProc.map(x => Math.abs(x.ef.prom)));
  const temas = [...new Set(s.map(x => x.tema || 'Sin tema'))];
  return `<h1>Historial</h1>
    <h2>Qué te funciona</h2>
    ${porProc.map(({p, ef}) => `<div style="margin:10px 0"><div class="small"><b>${esc(p.nombre)}</b> · ${ef.prom >= 0 ? '+' : ''}${ef.prom.toFixed(1)} escalones (${ef.n} ${ef.n > 1 ? 'sesiones' : 'sesión'})</div><div class="bar" style="width:${Math.max(3, Math.abs(ef.prom) / max * 100)}%;${ef.prom < 0 ? 'background:#c0392b' : ''}"></div></div>`).join('')}
    <h2 style="margin-top:24px">Por tema</h2>
    ${temas.map(t => {
      const ss = s.filter(x => (x.tema || 'Sin tema') === t);
      return `<div class="card"><h3>${esc(t)}</h3><div class="hist">${ss.map(x => `<div class="small"><span class="delta ${x.inicio - x.fin >= 0 ? 'up' : 'down'}">${x.inicio} → ${x.fin}</span> · ${esc(nombre(x.proceso))} <span class="mut">· ${esc(x.fecha)}</span></div>`).join('')}</div></div>`;
    }).join('')}
    <div class="fila"><button data-copiar-hist>Copiar datos (JSON)</button></div><p class="mut small" id="msg"></p>`;
}

/** Editor del catalogo en JSON. */
export function vCatalogo(st, d) {
  const tipos = Object.entries(ESPECIFICACION_TIPOS).map(([t, campos]) => `<code>${t}</code>${campos.length ? ` (${campos.join(', ')})` : ''}`).join(', ');
  return `<h1>Catálogo</h1>
    <p>Los niveles y procesos viven en este JSON. Para agregar un proceso no hace falta tocar código: sumá un objeto en <code>procesos</code> con su rango y sus pasos.</p>
    <div class="card small"><b>Tipos de paso y campos obligatorios:</b> ${tipos}. <code>reevaluar</code> va siempre al final. En los textos, <code>{dia}</code> es el número de vez que hacés ese proceso.</div>
    <textarea id="catJson" class="json">${esc(JSON.stringify(d.cat, null, 2))}</textarea>
    <div class="fila"><button class="pri" data-cat-guardar>Guardar</button><button data-cat-copiar>Copiar</button><button data-cat-reset>Restaurar original</button></div>
    <pre class="small" id="msg"></pre>`;
}

/** Pantalla de error fatal (catalogo ilegible). */
export function vError(mensaje) {
  return `<h1>No se pudo abrir la app</h1><pre class="card aviso small">${esc(mensaje)}</pre>`;
}
