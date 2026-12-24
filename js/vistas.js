/**
 * Vistas: cada funcion devuelve el HTML de una pantalla a partir del estado.
 * No guardan datos ni registran eventos (eso lo hace app.js).
 */
import {esc, color, corto} from './util.js';
import {recomendar, efectividad, nivel22Seguido, fuePeor, siguienteProceso} from './recomendador.js';
import {renderPaso, ESPECIFICACION_TIPOS} from './motor.js';

/** Cuantas recomendaciones se muestran antes de "Ver todos". */
const VISIBLES = 3;

const AVISO_BIENESTAR = `<div class="card aviso"><b>Antes de seguir.</b> Si esto viene durando o te pesa mucho, no te quedes solo con un ejercicio: hablá con alguien de confianza o con un profesional de salud mental. En una emergencia, llamá al 911.</div>`;

/** Escala completa como botones; attr es el data-atributo de la accion. */
export function escalaHTML(cat, sel, attr) {
  return `<div class="escala">${cat.niveles.map(l => `<button class="niv" style="--c:${color(l.n)}" ${attr}="${l.n}" aria-pressed="${sel === l.n}"><b>${l.n}</b><span>${esc(l.nombre)}</span></button>`).join('')}</div>`;
}

/** Texto del contador de sesiones discontinuadas (P2: van aparte del promedio). */
const discTexto = k => `${k} discontinuada${k > 1 ? 's' : ''}`;

/**
 * Tarjeta de un proceso recomendado. Los chips son informativos: el orden de
 * las tarjetas lo decide el numero del proceso (Original, p. 65-66).
 */
function tarjetaProceso({p, ef, f}, accion) {
  const chips = [
    `<span class="chip">#${p.numero} · ${p.min}–${p.max}</span>`,
    `<span class="chip">${p.minutos} min</span>`,
    p.frecuencia ? '<span class="chip">práctica</span>' : '',
    f?.tema ? '<span class="chip ok">para este tema</span>' : '',
    f?.fallo === 'mayor' ? '<span class="chip ok">número mayor</span>' : '',
    f?.fallo === 'mismo' ? '<span class="chip">la última vez te sentiste peor</span>' : '',
    ef?.n ? `<span class="chip">te sube ${ef.prom.toFixed(1)} en promedio (${ef.n})</span>` : '',
    ef?.disc ? `<span class="chip">${discTexto(ef.disc)}</span>` : ''
  ].join('');
  const cuando = p.cuando?.length ? `<details class="small"><summary>Cuándo usarlo</summary><ul>${p.cuando.map(c => `<li>${esc(c)}</li>`).join('')}</ul></details>` : '';
  return `<div class="card rec"><h3>${esc(p.nombre)}</h3><div>${esc(p.resumen)}</div>
    ${p.frecuencia ? `<div class="mut small">${esc(p.frecuencia)}</div>` : ''}
    ${cuando}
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

/**
 * Control "igual o mejor" (Original, p. 66), siempre visible durante la sesion
 * salvo en la reevaluacion. "Peor" lleva a discontinuar el proceso.
 */
function controlHTML(s) {
  const ult = (s.controles || []).at(-1);
  const anotado = ult && ult.paso === s.paso && ult.resp === 'igual-o-mejor'
    ? '<p class="small">Anotado. Igual o mejor ya es avance: seguí con el proceso.</p>' : '';
  return `<div class="card control"><p class="small"><b>Pasaron unos minutos: ¿me siento igual o mejor que al empezar?</b></p>
    <div class="fila"><button data-control="igual-o-mejor">Igual o mejor</button><button data-control="peor">Peor</button></div>${anotado}</div>`;
}

/** Pantalla para cerrar una sesion discontinuada: pide el nivel actual antes de guardarla. */
function discontinuarHTML(d) {
  return `<div class="card aviso">El libro sugiere no insistir: si después de unos minutos no te sentís igual o mejor, dejá este proceso y probá el siguiente de número mayor.</div>
    <h2>¿Cómo te sentís ahora sobre el tema?</h2>
    <p class="mut small">Marcalo para cerrar la sesión. Después te ofrecemos el siguiente proceso.</p>
    ${escalaHTML(d.cat, null, 'data-fin')}
    <div class="fila"><button data-control-volver>Seguir con este proceso</button></div>`;
}

/** Pantalla de un paso de la sesion en curso. */
export function vSesion(st, d) {
  const s = st.ses, p = d.cat.procesos.find(x => x.id === s.proceso), paso = p.pasos[s.paso];
  let h = `<p class="mut small">${esc(st.tema || 'Sin tema')} · empezaste en ${s.inicio} (${esc(corto(d.cat, s.inicio))})${p.frecuencia ? ` · día ${s.dia}` : ''}</p>
    <h1>${esc(p.nombre)}</h1>
    <div class="pasos">${p.pasos.map((_, i) => `<i class="${i <= s.paso ? 'on' : ''}"></i>`).join('')}</div>`;
  if (s.discontinuar) return h + discontinuarHTML(d);
  if (s.paso === 0 && p.aviso) h += `<div class="card aviso small">${esc(p.aviso)}</div>`;
  h += renderPaso(paso, s, {cat: d.cat});
  h += `<div class="fila">${s.paso > 0 ? '<button data-atras>Atrás</button>' : '<button data-cancelar>Cancelar</button>'}${paso.tipo !== 'reevaluar' ? '<button class="pri" data-sig>Siguiente</button>' : ''}</div>`;
  if (paso.tipo !== 'reevaluar') h += controlHTML(s);
  return h;
}

/**
 * Bloque "Siguiente proceso" del resultado cuando la sesion fue peor:
 * el siguiente de numero mayor (Original, p. 66), con aviso si esta fuera de rango.
 */
function siguienteHTML(x, p, d) {
  const sig = p ? siguienteProceso(p.numero, x.fin, d.cat) : null;
  if (!sig) return '<p class="mut">No quedan procesos de número mayor que este. Podés volver al inicio y elegir de nuevo.</p>';
  const aviso = sig.fueraDeRango
    ? `<div class="card aviso small">Ningún proceso de número mayor incluye el nivel ${x.fin}. Este es el siguiente, aunque está pensado para los niveles ${sig.p.min} a ${sig.p.max}.</div>` : '';
  return `<h2>Siguiente proceso</h2>${aviso}` + tarjetaProceso({p: sig.p, ef: efectividad(sig.p.id, d.sesiones), f: null}, 'data-seguir');
}

/** Resultado al terminar una sesion. */
export function vResultado(st, d) {
  const x = st.res, dif = x.inicio - x.fin, p = d.cat.procesos.find(q => q.id === x.proceso);
  const peor = fuePeor(x);
  const titulo = x.estado === 'discontinuada' ? 'Lo dejaste a tiempo'
    : dif > 0 ? `Subiste ${dif} escalón${dif > 1 ? 'es' : ''}` : dif === 0 ? 'Te quedaste en el mismo nivel' : 'Bajaste un poco';
  // Regla del libro (Original, p. 66): igual o mejor es exito; peor lleva al siguiente de numero mayor.
  const regla = peor ? '<p>Si después de unos minutos no te sentís igual o mejor, el libro sugiere dejar el proceso y probar el siguiente de número mayor.</p>'
    : dif === 0 ? '<p>Sentirte igual también cuenta: no empeoraste. Lo que importa es encontrar algún alivio, aunque sea leve.</p>'
    : '<p>Un alivio leve ya es avance, y vino de tu propio esfuerzo.</p>';
  let seguir;
  if (peor) {
    seguir = siguienteHTML(x, p, d);
  } else {
    const recs = recomendar(x.fin, {cat: d.cat, sesiones: d.sesiones, tema: x.tema}).filter(r => r.p.id !== x.proceso).slice(0, 2);
    seguir = recs.length ? `<h2>Para seguir desde ${x.fin}</h2>` + recs.map(r => tarjetaProceso(r, 'data-seguir')).join('') : '';
  }
  return `<h1>${titulo}</h1>
    <div class="card"><span class="delta ${dif >= 0 ? 'up' : 'down'}">${x.inicio} → ${x.fin}</span> · ${esc(corto(d.cat, x.fin))}<br>
    <span class="mut small">${esc(p?.nombre || x.proceso)} · ${esc(x.tema || 'Sin tema')}</span></div>
    ${regla}
    ${x.fin === 22 || nivel22Seguido(d.sesiones) ? AVISO_BIENESTAR : ''}
    ${seguir}
    <div class="fila"><button data-vista="inicio">Volver</button><button data-vista="historial">Ver historial</button></div>`;
}

/** Historial: efectividad por proceso y sesiones por tema. */
export function vHistorial(st, d) {
  const s = d.sesiones.slice().reverse();
  if (!s.length) return `<h1>Historial</h1><p class="mut">Todavía no hay sesiones. Cuando termines un proceso aparece acá.</p>`;
  const nombre = id => d.cat.procesos.find(p => p.id === id)?.nombre || id;
  const porProc = d.cat.procesos.map(p => ({p, ef: efectividad(p.id, d.sesiones)})).filter(x => x.ef);
  const max = Math.max(1, ...porProc.filter(x => x.ef.n).map(x => Math.abs(x.ef.prom)));
  const temas = [...new Set(s.map(x => x.tema || 'Sin tema'))];
  // P2: el promedio y la barra salen de las sesiones completas; las discontinuadas van como contador aparte.
  const lineaProc = ({p, ef}) => {
    const prom = ef.n ? `${ef.prom >= 0 ? '+' : ''}${ef.prom.toFixed(1)} escalones (${ef.n} ${ef.n > 1 ? 'sesiones completas' : 'sesión completa'})` : 'sin sesiones completas';
    const disc = ef.disc ? ` · <span class="chip">${discTexto(ef.disc)}</span>` : '';
    const barra = ef.n ? `<div class="bar" style="width:${Math.max(3, Math.abs(ef.prom) / max * 100)}%;${ef.prom < 0 ? 'background:#c0392b' : ''}"></div>` : '';
    return `<div style="margin:10px 0"><div class="small"><b>${esc(p.nombre)}</b> · ${prom}${disc}</div>${barra}</div>`;
  };
  return `<h1>Historial</h1>
    <h2>Qué te funciona</h2>
    ${porProc.map(lineaProc).join('')}
    <h2 style="margin-top:24px">Por tema</h2>
    ${temas.map(t => {
      const ss = s.filter(x => (x.tema || 'Sin tema') === t);
      return `<div class="card"><h3>${esc(t)}</h3><div class="hist">${ss.map(x => `<div class="small"><span class="delta ${x.inicio - x.fin >= 0 ? 'up' : 'down'}">${x.inicio} → ${x.fin}</span> · ${esc(nombre(x.proceso))}${x.estado === 'discontinuada' ? ' <span class="chip">discontinuada</span>' : ''}${x.fueraDeRango ? ' <span class="chip">fuera de rango</span>' : ''} <span class="mut">· ${esc(x.fecha)}</span></div>`).join('')}</div></div>`;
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
