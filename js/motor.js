/**
 * Motor de pasos: dibuja y maneja cada tipo de paso generico del catalogo.
 *
 * El motor no conoce ningun proceso en particular: solo interpreta tipos de paso.
 * Una sesion (s) tiene: id, proceso, paso, inicio, actual, dia, resp (respuestas
 * de esta sesion), tmp (campos a medio escribir) y reg (registros persistentes
 * del proceso, que sobreviven entre sesiones).
 */
import {esc, color, nivel, numero} from './util.js';
import {restante, prepararSonido, sonar, mantenerPantalla} from './cronometro.js';

/**
 * Campos obligatorios de cada tipo de paso. Es la fuente unica que usa el
 * validador del catalogo (catalogo.js): agregar un tipo nuevo empieza aca.
 */
export const ESPECIFICACION_TIPOS = {
  info:         ['texto'],
  texto:        ['key', 'prompt'],
  lista:        ['key', 'prompt', 'n'],
  temporizador: ['segundos', 'texto'],
  rueda:        ['key', 'centro', 'n'],
  calificar:    ['key', 'prompt'],
  porques:      ['key', 'prompt', 'n'],
  columnas:     ['key', 'izq', 'der', 'n'],
  nivel:        ['key', 'prompt'],
  acotar:       ['key', 'prompt', 'polos', 'secuencia'],
  escalon:      ['key', 'rondas'],
  registro:     ['key', 'prompt', 'campos'],
  reevaluar:    []
};

/**
 * Descripcion funcional de cada tipo de paso, para la vista Catalogo (lectura de
 * la psicologa). Cada funcion recibe el paso y devuelve {titulo, detalle}:
 * titulo dice que hace la persona; detalle, el texto o los parametros del paso.
 * Al agregar un tipo a ESPECIFICACION_TIPOS hay que describirlo aca tambien.
 */
export const DESCRIPCION_TIPOS = {
  info:         p => ({titulo: 'Explicación para leer', detalle: p.texto}),
  texto:        p => ({titulo: 'Respuesta escrita', detalle: p.prompt}),
  lista:        p => ({titulo: `Lista de ${p.n} renglones`, detalle: p.prompt}),
  temporizador: p => ({titulo: `Pausa con temporizador de ${reloj(p.segundos)}`, detalle: p.texto}),
  rueda:        p => ({titulo: `Rueda de ${p.n} frases alrededor de lo escrito en un paso anterior`, detalle: 'Frases generales que la persona ya puede creer; las que la alejan se borran.'}),
  calificar:    p => ({titulo: 'Pensamientos que se califican como mejor, igual o peor', detalle: p.prompt + (p.min ? ` (al menos ${p.min})` : '')}),
  porques:      p => ({titulo: `${p.n} pares de deseo y su porqué`, detalle: p.prompt}),
  columnas:     p => ({titulo: `Dos columnas de ${p.n} renglones`, detalle: `${p.izq} / ${p.der}`}),
  nivel:        p => ({titulo: 'Elegir un nivel de la escala', detalle: p.prompt}),
  acotar:       p => ({titulo: 'Ubicar la emoción comparando de a pares', detalle: `${p.prompt} Polos: ${p.polos.map(x => `${x.n} (${x.texto})`).join(' y ')}.`}),
  escalon:      p => ({titulo: `Subir de a un escalón, ${p.rondas} rondas`, detalle: 'En cada ronda: un pensamiento sobre el tema que dé un poco de alivio y la emoción que expresa.'}),
  registro:     p => ({titulo: 'Registro que se conserva entre sesiones', detalle: `${p.prompt} Campos: ${p.campos.map(c => c.etiqueta).join(', ')}.` + (p.presupuestoPorDia ? ` Presupuesto de ${numero(p.presupuestoPorDia)} por día de práctica.` : '')}),
  reevaluar:    () => ({titulo: 'Reevaluación', detalle: 'La persona elige en la escala cómo se siente al terminar. Se compara con el nivel inicial.'})
};

/** Explicacion general de cada tipo de paso, para el glosario de la vista Catalogo. */
export const GLOSARIO_TIPOS = {
  info: 'Un texto que explica el ejercicio o la idea del paso. No pide respuesta.',
  texto: 'Una pregunta que se responde con un texto libre.',
  lista: 'Una cantidad fija de renglones para completar (por ejemplo, cosas que la persona aprecia).',
  temporizador: 'Una pausa con reloj para quedarse con una sensación o una imagen. Se inicia y se pausa a mano, se puede alargar de a un minuto y suena suave al terminar.',
  rueda: 'Doce frases alrededor de una idea central escrita antes, como las horas de un reloj. Cada frase completada pinta un sector.',
  calificar: 'La persona escribe pensamientos y califica cada uno como mejor, igual o peor que al empezar.',
  porques: 'Pares de deseo y su porqué, para enfocar la atención en lo que se quiere.',
  columnas: 'Dos listas enfrentadas; por ejemplo, lo que la persona hará hoy y lo que deja en manos del Universo.',
  nivel: 'La persona elige un nivel de la escala dentro del proceso.',
  acotar: 'Ubica la emoción actual comparando de a dos emociones hasta llegar a un nivel. Si queda fuera del rango del proceso, la app avisa y deja seguir o ver los procesos de ese nivel.',
  escalon: 'Rondas de un pensamiento que dé un poco de alivio y la emoción que expresa, para subir de a un escalón.',
  registro: 'Una lista de entradas que se conserva entre sesiones (por ejemplo, cheques, objetos guardados o pagos). Puede tener un presupuesto por día de práctica.',
  reevaluar: 'Último paso de todos los procesos: la persona elige cómo se siente ahora y la app lo compara con el nivel inicial.'
};

/**
 * Describe un paso para la vista Catalogo. Los marcadores {dia} y {dia*N} se
 * muestran como texto, porque dependen de la practica de cada persona.
 * @param {object} paso paso del catalogo
 * @returns {{titulo: string, detalle: string}}
 */
export function describirPaso(paso) {
  const fn = DESCRIPCION_TIPOS[paso.tipo];
  if (!fn) return {titulo: `Tipo de paso desconocido: ${paso.tipo}`, detalle: ''};
  const r = fn(paso);
  const marcador = (_, mult) => mult ? `[día de práctica × ${mult}]` : '[día de práctica]';
  return {titulo: r.titulo, detalle: String(r.detalle ?? '').replace(/\{dia(?:\*(\d+))?\}/g, marcador)};
}

/** Etiquetas visibles de la calificacion del paso "calificar". */
const CALIFICACIONES = {mejor: 'Mejor', igual: 'Igual', peor: 'Peor'};

let tick = null;

/** Hora de fin (ms) del temporizador en curso. */
let finEn = 0;

/** Detiene el temporizador en curso, si lo hay. */
export function detenerTimer() {
  clearInterval(tick);
  tick = null;
  mantenerPantalla(false);
}

/**
 * Pone a correr el temporizador desde s.timer segundos. Al llegar a cero suena
 * el aviso. Solo toca el reloj y su boton, para no perder el resto de la pantalla.
 */
function arrancarTimer(s) {
  detenerTimer();
  prepararSonido();
  mantenerPantalla(true);
  finEn = Date.now() + s.timer * 1000;
  tick = setInterval(() => {
    s.timer = restante(finEn, Date.now());
    const el = document.getElementById('timer');
    if (el) el.textContent = s.timer <= 0 ? 'Listo' : reloj(s.timer);
    if (s.timer > 0) return;
    detenerTimer();
    sonar();
    const bt = document.querySelector('[data-timer]');
    if (bt) bt.textContent = 'Iniciar';
  }, 250);
}

/**
 * Reemplaza {dia} y {dia*N} en un texto con el numero de dia de la practica.
 * @param {string} texto
 * @param {object} s sesion
 */
export function plantilla(texto, s) {
  return String(texto ?? '').replace(/\{dia(?:\*(\d+))?\}/g, (_, mult) => mult ? numero(s.dia * Number(mult)) : String(s.dia));
}

/** Formatea segundos como m:ss, o "Ns" si es menos de un minuto. */
const reloj = seg => seg >= 60 ? `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}` : `${seg}s`;

/** Botones de una porcion de la escala, con el atributo de accion indicado. */
function botonesEscala(cat, desde, hasta, attr, sel) {
  const ns = cat.niveles.filter(l => l.n >= desde && l.n <= hasta);
  return `<div class="escala">${ns.map(l => `<button class="niv" style="--c:${color(l.n)}" ${attr}="${l.n}" aria-pressed="${sel === l.n}"><b>${l.n}</b><span>${esc(l.nombre)}</span></button>`).join('')}</div>`;
}

/* ---------- paso "acotar" (Original, p. 127) ----------
 * Identifica la emocion actual comparando de a dos. Primero los dos polos del
 * paso (con poder / impotente). Despues, el polo elegido contra emociones de la
 * secuencia, cada vez mas cercanas a el. Cuando la persona elige la otra emocion,
 * o se termina la secuencia, se muestra el tramo acotado para marcar el nivel exacto.
 *
 * Estado guardado en s.resp[key]:
 *   polo     nivel del polo elegido (null hasta la primera respuesta)
 *   ultimo   ultima emocion que la persona descarto frente al polo
 *   i        indice de la proxima emocion de la secuencia
 *   elegido  emocion de la secuencia que eligio en lugar del polo (o null)
 *   nivel    nivel final marcado (o null)
 */

/** Cuantos niveles a cada lado de la emocion elegida se ofrecen en el tramo final. */
const VECINOS_ACOTAR = 2;

/**
 * Secuencia de comparacion hacia el polo elegido. La del catalogo se acerca al
 * segundo polo (p. ej. 10, 14, 17, 20 hacia el 22); hacia el primero se espeja.
 * @param {object} paso paso "acotar" del catalogo
 * @param {number} polo nivel del polo elegido
 * @returns {number[]}
 */
export function secuenciaAcotar(paso, polo) {
  const [a, b] = paso.polos.map(x => x.n);
  return polo === b ? paso.secuencia : paso.secuencia.map(x => a + b - x);
}

/**
 * Niveles del tramo final, de menor a mayor.
 * Si eligio una emocion de la secuencia: esa emocion y sus vecinos, sin llegar
 * al polo ni a la ultima descartada. Si se termino la secuencia sin elegir otra:
 * lo que queda entre la ultima descartada y el polo, polo incluido.
 * @returns {number[]}
 */
export function tramoAcotar(e) {
  const lo = Math.min(e.ultimo, e.polo), hi = Math.max(e.ultimo, e.polo);
  const enTramo = e.elegido == null
    ? n => n > lo && n < hi || n === e.polo
    : n => n > lo && n < hi && Math.abs(n - e.elegido) <= VECINOS_ACOTAR;
  return Array.from({length: 22}, (_, i) => i + 1).filter(enTramo);
}

/**
 * Que hay que preguntar ahora en el paso "acotar".
 * @param {object} paso paso del catalogo
 * @param {object} e estado (vacio al empezar)
 * @returns {{tipo: 'polos'}|{tipo: 'par', polo: number, otra: number}|{tipo: 'tramo', niveles: number[]}|{tipo: 'listo', nivel: number}}
 */
export function preguntaAcotar(paso, e) {
  if (e.nivel != null) return {tipo: 'listo', nivel: e.nivel};
  if (e.polo == null) return {tipo: 'polos'};
  const seq = secuenciaAcotar(paso, e.polo);
  if (e.elegido != null || e.i >= seq.length) return {tipo: 'tramo', niveles: tramoAcotar(e)};
  return {tipo: 'par', polo: e.polo, otra: seq[e.i]};
}

/**
 * Aplica una respuesta del paso "acotar" y devuelve el estado nuevo (no modifica el anterior).
 * @param {object} paso paso del catalogo
 * @param {object} e estado actual
 * @param {number} n nivel que la persona eligio
 * @returns {object} estado nuevo
 */
export function responderAcotar(paso, e, n) {
  const q = preguntaAcotar(paso, e);
  if (q.tipo === 'polos') {
    const otro = paso.polos.map(x => x.n).find(x => x !== n);
    return {polo: n, ultimo: otro, i: 0, elegido: null, nivel: null};
  }
  if (q.tipo === 'par' && n === q.polo) return {...e, ultimo: q.otra, i: e.i + 1};
  if (q.tipo === 'par' && n === q.otra) return {...e, elegido: q.otra};
  if (q.tipo === 'tramo' && q.niveles.includes(n)) return {...e, nivel: n};
  // Respuesta que no corresponde a la pregunta actual (p. ej. doble toque): se ignora.
  return e;
}

/* ---------- render por tipo ---------- */

const RENDER = {
  info: (p, s) => `<div class="card info">${esc(plantilla(p.texto, s))}</div>`,

  texto: (p, s) => `<label for="f-${p.key}">${esc(p.prompt)}</label>
    <textarea id="f-${p.key}" data-k="${p.key}" placeholder="${esc(p.placeholder || '')}">${esc(s.resp[p.key] || '')}</textarea>`,

  lista: (p, s) => {
    const a = s.resp[p.key] || [];
    return `<label>${esc(p.prompt)}</label>` + Array.from({length: p.n}, (_, i) =>
      `<input id="f-${p.key}-${i}" data-k="${p.key}" data-i="${i}" value="${esc(a[i] || '')}" placeholder="${esc(p.prefijo || `${i + 1}.`)}" class="item">`).join('');
  },

  temporizador: (p, s) => {
    const rest = s.timer ?? p.segundos;
    return `<div class="card info">${esc(p.texto)}</div><div class="timer" id="timer">${rest <= 0 ? 'Listo' : reloj(rest)}</div>
      <div class="fila"><button data-timer>${tick ? 'Pausar' : 'Iniciar'}</button><button data-mas-minuto>+1 min</button></div>`;
  },

  rueda: (p, s) => {
    const a = s.resp[p.key] || [];
    return `<svg class="rueda" viewBox="-110 -110 220 220" id="ruedaSvg"></svg>
      <div class="card" style="text-align:center"><b>${esc(s.resp[p.centro] || '(sin centro)')}</b></div>
      <p class="mut small">Frases generales sobre el centro que ya puedas creer. Si una te tira de la rueda, borrala.</p>` +
      Array.from({length: p.n}, (_, i) => `<input id="f-${p.key}-${i}" data-k="${p.key}" data-i="${i}" data-rueda value="${esc(a[i] || '')}" placeholder="${i === 0 ? 12 : i}:00" class="item">`).join('');
  },

  calificar: (p, s) => {
    const a = s.resp[p.key] || [];
    const faltan = Math.max(0, (p.min || 0) - a.length);
    return (a.length ? `<div class="hist">${a.map(x => `<div class="small"><span class="chip cal-${x.cal}">${CALIFICACIONES[x.cal]}</span>${esc(x.texto)}</div>`).join('')}</div>` : '') +
      `<label for="calT">${esc(p.prompt)}</label><textarea id="calT" data-tmp="cal">${esc(s.tmp.cal || '')}</textarea>
      <p class="mut small">Comparado con cómo te sentías al empezar, este pensamiento te hace sentir...</p>
      <div class="fila">${Object.entries(CALIFICACIONES).map(([k, v]) => `<button data-calificar="${k}">${v}</button>`).join('')}</div>
      ${faltan ? `<p class="mut small">Probá al menos ${faltan} más.</p>` : ''}`;
  },

  porques: (p, s) => {
    const a = s.resp[p.key] || [];
    return `<label>${esc(p.prompt)}</label>` + Array.from({length: p.n}, (_, i) => `<div class="card par">
      <input data-k="${p.key}" data-i="${i}" data-campo="item" value="${esc(a[i]?.item || '')}" placeholder="${esc(p.etiquetaItem || 'Deseo')} ${i + 1}">
      <textarea data-k="${p.key}" data-i="${i}" data-campo="porque" placeholder="${esc(p.etiquetaPorque || '... porque')}">${esc(a[i]?.porque || '')}</textarea></div>`).join('');
  },

  columnas: (p, s) => {
    const a = s.resp[p.key] || {izq: [], der: []};
    const col = (lado, titulo) => `<div><h3>${esc(titulo)}</h3>` + Array.from({length: p.n}, (_, i) =>
      `<input data-k="${p.key}" data-lado="${lado}" data-i="${i}" value="${esc(a[lado]?.[i] || '')}" placeholder="${i + 1}." class="item">`).join('') + '</div>';
    return `<div class="columnas">${col('izq', p.izq)}${col('der', p.der)}</div>`;
  },

  nivel: (p, s, ctx) => `<label>${esc(p.prompt)}</label>` + botonesEscala(ctx.cat, 1, 22, 'data-nivel-paso', s.resp[p.key]),

  acotar: (p, s, ctx) => {
    const e = s.resp[p.key] || {};
    const q = preguntaAcotar(p, e);
    const opcion = (n, texto) => `<button class="niv" style="--c:${color(n)}" data-acotar="${n}"><b>${n}</b><span>${esc(texto)}</span></button>`;
    const reiniciar = e.polo != null ? '<div class="fila"><button data-acotar-reset>Volver a empezar</button></div>' : '';
    if (q.tipo === 'polos') return `<label>${esc(p.prompt)}</label><div class="escala">${p.polos.map(x => opcion(x.n, x.texto)).join('')}</div>`;
    if (q.tipo === 'par') return `<label>${esc(p.prompt)}</label><div class="escala">${[q.polo, q.otra].sort((a, b) => a - b).map(n => opcion(n, nivel(ctx.cat, n).nombre)).join('')}</div>` + reiniciar;
    if (q.tipo === 'tramo') return `<label>¿Cuál de estas lo describe mejor?</label>` + botonesEscala(ctx.cat, q.niveles[0], q.niveles[q.niveles.length - 1], 'data-acotar', null) + reiniciar;
    // P1 (usuario, 2026-12-23): si el nivel acotado queda fuera del rango del proceso,
    // se avisa y la persona elige entre seguir igual o ver los procesos de ese nivel.
    const proc = ctx.cat.procesos.find(x => x.id === s.proceso);
    const fuera = proc && (q.nivel < proc.min || q.nivel > proc.max)
      ? `<div class="card aviso small">Este proceso está pensado para los niveles ${proc.min} a ${proc.max}, y estás en el ${q.nivel}. Podés seguir igual o ver los procesos para tu nivel.
          <div class="fila"><button data-sig>Seguir igual</button><button data-acotar-otros="${q.nivel}">Ver procesos para el ${q.nivel}</button></div></div>` : '';
    return `<div class="card" style="border-left:10px solid ${color(q.nivel)}">Lo que sentís ahora: <b>${q.nivel} · ${esc(nivel(ctx.cat, q.nivel).nombre)}</b>. Desde acá empieza el ascenso.</div>` + fuera + reiniciar;
  },

  escalon: (p, s, ctx) => {
    const a = s.resp[p.key] || [];
    const act = s.actual;
    let h = `<div class="card" style="border-left:10px solid ${color(act)}">Ahora: <b>${act} · ${esc(nivel(ctx.cat, act).nombre)}</b></div>`;
    if (a.length) h += `<div class="hist">${a.map(x => `<div class="small"><span class="chip" style="border-color:${color(x.n)}">${x.n}</span>${esc(x.texto)}</div>`).join('')}</div>`;
    if (s.tmp.escMsg) h += `<p class="small">${esc(s.tmp.escMsg)}</p>`;
    if (a.length >= p.rondas) return h + `<div class="card">Buen recorrido. Pasá a la reevaluación.</div>`;
    return h + `<label for="escT">Un pensamiento sobre el tema que te dé un poco de alivio</label>
      <textarea id="escT" data-tmp="escT">${esc(s.tmp.escT || '')}</textarea>
      <label>¿Qué emoción expresa?</label>${botonesEscala(ctx.cat, Math.max(1, act - 7), Math.min(22, act + 2), 'data-esc', s.tmp.escN)}
      <div class="fila"><button class="pri" data-subir>Registrar</button></div>`;
  },

  registro: (p, s) => {
    const todas = s.reg[p.key] || [];
    const deSesion = todas.filter(x => x.ses === s.id);
    let h = '';
    if (p.presupuestoPorDia) {
      const deposito = s.dia * p.presupuestoPorDia;
      const gastado = deSesion.reduce((t, x) => t + Number(x[p.total] || 0), 0);
      h += `<div class="card meta">Depósito del día ${s.dia}: <b>${numero(deposito)}</b> · Gastado: ${numero(gastado)} · Disponible: <b>${numero(deposito - gastado)}</b></div>`;
    }
    h += `<label>${esc(p.prompt)}</label>` + p.campos.map(c =>
      `<input data-regcampo="${c.k}" type="${c.tipo === 'numero' ? 'number' : 'text'}" inputmode="${c.tipo === 'numero' ? 'decimal' : 'text'}" placeholder="${esc(c.etiqueta)}" value="${esc(s.tmp.reg?.[c.k] || '')}" class="item">`).join('') +
      `<div class="fila"><button class="pri" data-reg-agregar>Agregar</button></div>`;
    if (!todas.length) return h + `<p class="mut small">Todavía no hay registros.</p>`;
    if (p.buscar) h += `<input data-reg-buscar placeholder="Buscar..." class="item">`;
    h += `<p class="mut small">${todas.length} en total · ${deSesion.length} hoy</p><div class="hist" id="regLista">` +
      todas.map((x, i) => ({x, i})).reverse().map(({x, i}) => {
        const txt = p.campos.map(c => c.tipo === 'numero' ? numero(x[c.k]) : x[c.k]).filter(Boolean).join(' · ');
        return `<div class="small reg" data-texto="${esc(txt.toLowerCase())}"><span class="mut">${esc(x.fecha.slice(0, 10))}</span> ${esc(txt)} <button class="mini" data-reg-borrar="${i}" aria-label="Borrar">×</button></div>`;
      }).join('') + '</div>';
    return h;
  },

  reevaluar: (p, s, ctx) => `<h2>¿Cómo te sentís ahora sobre el tema?</h2>
    <p class="mut small">Empezaste en ${s.inicio}. Elegí con honestidad: no subir también es información. Al marcar la emoción, la sesión queda registrada en el historial.</p>` + botonesEscala(ctx.cat, 1, 22, 'data-fin', null)
};

/**
 * Devuelve el HTML de un paso.
 * @param {object} paso paso del catalogo
 * @param {object} s sesion en curso
 * @param {{cat: object}} ctx contexto (catalogo vigente)
 */
export function renderPaso(paso, s, ctx) {
  const fn = RENDER[paso.tipo];
  return fn ? fn(paso, s, ctx) : `<div class="card aviso">Tipo de paso desconocido: ${esc(paso.tipo)}</div>`;
}

/** Tareas posteriores al render que necesitan el DOM (dibujo de la rueda). */
export function despuesDeRender(paso, s) {
  if (paso.tipo === 'rueda') dibujarRueda(paso, s);
}

/** Dibuja los 12 sectores de la rueda, coloreando los que tienen frase. */
function dibujarRueda(paso, s) {
  const svg = document.getElementById('ruedaSvg');
  if (!svg) return;
  const a = s.resp[paso.key] || [];
  let g = '';
  for (let i = 0; i < paso.n; i++) {
    const a0 = (i / paso.n) * 2 * Math.PI - Math.PI / 2 + 0.04, a1 = ((i + 1) / paso.n) * 2 * Math.PI - Math.PI / 2 - 0.04;
    const P = (r, t) => `${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}`;
    const on = (a[i] || '').trim();
    g += `<path d="M${P(100, a0)} A100 100 0 0 1 ${P(100, a1)} L${P(62, a1)} A62 62 0 0 0 ${P(62, a0)}Z" fill="${on ? color(Math.max(1, 12 - i)) : 'none'}" stroke="currentColor" stroke-opacity=".25"/>`;
  }
  const n = a.filter(x => (x || '').trim()).length;
  g += `<text text-anchor="middle" dominant-baseline="middle" font-size="30" font-weight="800" fill="currentColor">${n}/${paso.n}</text>`;
  svg.innerHTML = g;
}

/**
 * Procesa una escritura en un campo del paso actual. No vuelve a dibujar la
 * pantalla (perderia el foco); solo actualiza el estado y, si hace falta, el SVG.
 * @param {HTMLElement} t campo que cambio
 */
export function manejarInput(t, s, paso) {
  if (t.dataset.tmp) { s.tmp[t.dataset.tmp] = t.value; return; }
  if (t.dataset.regcampo) { (s.tmp.reg = s.tmp.reg || {})[t.dataset.regcampo] = t.value; return; }
  if (t.hasAttribute('data-reg-buscar')) {
    const q = t.value.trim().toLowerCase();
    document.querySelectorAll('#regLista .reg').forEach(el => { el.hidden = q && !el.dataset.texto.includes(q); });
    return;
  }
  const k = t.dataset.k;
  if (!k) return;
  const i = t.dataset.i !== undefined ? +t.dataset.i : null;
  if (t.dataset.lado) {
    const o = s.resp[k] = s.resp[k] || {izq: [], der: []};
    o[t.dataset.lado][i] = t.value;
  } else if (t.dataset.campo) {
    const a = s.resp[k] = s.resp[k] || [];
    (a[i] = a[i] || {})[t.dataset.campo] = t.value;
  } else if (i !== null) {
    (s.resp[k] = s.resp[k] || [])[i] = t.value;
  } else {
    s.resp[k] = t.value;
  }
  if (t.hasAttribute('data-rueda')) dibujarRueda(paso, s);
}

/**
 * Procesa un click en un boton del paso actual.
 * @param {DOMStringMap} d dataset del boton
 * @param {object} ctx incluye guardarRegistros(procesoId, reg) y render()
 * @returns {Promise<boolean>} true si el click era de este paso
 */
export async function manejarClick(d, s, paso, ctx) {
  if (d.calificar) {
    const texto = (s.tmp.cal || '').trim();
    if (!texto) return true;
    (s.resp[paso.key] = s.resp[paso.key] || []).push({texto, cal: d.calificar});
    s.tmp.cal = '';
    ctx.render();
    return true;
  }
  if (d.nivelPaso) { s.resp[paso.key] = +d.nivelPaso; ctx.render(); return true; }
  if (d.acotar) {
    const e = responderAcotar(paso, s.resp[paso.key] || {}, +d.acotar);
    s.resp[paso.key] = e;
    if (e.nivel != null) {
      // El nivel acotado es una identificacion mas precisa: reemplaza el inicio de la sesion.
      if (s.inicioElegido == null) s.inicioElegido = s.inicio;
      s.inicio = s.actual = e.nivel;
    }
    ctx.render();
    return true;
  }
  if (d.acotarReset !== undefined) {
    delete s.resp[paso.key];
    // Vuelve al nivel que la persona eligio en la pantalla principal.
    if (s.inicioElegido != null) s.inicio = s.actual = s.inicioElegido;
    ctx.render();
    return true;
  }
  if (d.esc) { s.tmp.escN = +d.esc; ctx.render(); return true; }
  if (d.subir !== undefined) {
    const texto = (s.tmp.escT || '').trim();
    if (!texto || !s.tmp.escN) { s.tmp.escMsg = 'Escribí el pensamiento y elegí qué emoción expresa.'; ctx.render(); return true; }
    const n = s.tmp.escN;
    (s.resp[paso.key] = s.resp[paso.key] || []).push({desde: s.actual, n, texto});
    s.tmp.escMsg = n < s.actual ? `Alivio: de ${s.actual} a ${n}.` : 'Sin alivio todavía: probá otro pensamiento, aunque sea apenas distinto.';
    if (n < s.actual) s.actual = n;
    s.tmp.escT = ''; s.tmp.escN = null;
    ctx.render();
    return true;
  }
  if (d.regAgregar !== undefined) {
    const v = s.tmp.reg || {};
    if (!paso.campos.some(c => String(v[c.k] || '').trim())) return true;
    const entrada = {fecha: ctx.hoy(), ses: s.id};
    for (const c of paso.campos) entrada[c.k] = c.tipo === 'numero' ? Number(v[c.k] || 0) : String(v[c.k] || '').trim();
    (s.reg[paso.key] = s.reg[paso.key] || []).push(entrada);
    s.tmp.reg = {};
    await ctx.guardarRegistros(s.proceso, s.reg);
    ctx.render();
    return true;
  }
  if (d.regBorrar !== undefined) {
    s.reg[paso.key].splice(+d.regBorrar, 1);
    await ctx.guardarRegistros(s.proceso, s.reg);
    ctx.render();
    return true;
  }
  if (d.timer !== undefined) {
    if (tick) { detenerTimer(); ctx.render(); return true; }
    if (s.timer == null || s.timer <= 0) s.timer = paso.segundos;
    arrancarTimer(s);
    ctx.render();
    return true;
  }
  if (d.masMinuto !== undefined) {
    // Antes de iniciar o en pausa solo suma; corriendo o ya terminado, sigue contando.
    const seguir = tick || s.timer === 0;
    s.timer = (s.timer ?? paso.segundos) + 60;
    if (seguir) arrancarTimer(s);
    ctx.render();
    return true;
  }
  return false;
}
