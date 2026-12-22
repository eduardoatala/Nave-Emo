/**
 * Motor de pasos: dibuja y maneja cada tipo de paso generico del catalogo.
 *
 * El motor no conoce ningun proceso en particular: solo interpreta tipos de paso.
 * Una sesion (s) tiene: id, proceso, paso, inicio, actual, dia, resp (respuestas
 * de esta sesion), tmp (campos a medio escribir) y reg (registros persistentes
 * del proceso, que sobreviven entre sesiones).
 */
import {esc, color, nivel, numero} from './util.js';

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
  escalon:      ['key', 'rondas'],
  registro:     ['key', 'prompt', 'campos'],
  reevaluar:    []
};

/** Etiquetas visibles de la calificacion del paso "calificar". */
const CALIFICACIONES = {mejor: 'Mejor', igual: 'Igual', peor: 'Peor'};

let tick = null;

/** Detiene el temporizador en curso, si lo hay. */
export function detenerTimer() {
  clearInterval(tick);
  tick = null;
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
      <div class="fila"><button data-timer>${tick ? 'Pausar' : 'Iniciar'}</button></div>`;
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
    <p class="mut small">Empezaste en ${s.inicio}. Elegí con honestidad: no subir también es información.</p>` + botonesEscala(ctx.cat, 1, 22, 'data-fin', null)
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
    tick = setInterval(() => {
      s.timer--;
      const el = document.getElementById('timer');
      if (el) el.textContent = s.timer <= 0 ? 'Listo' : reloj(s.timer);
      if (s.timer <= 0) {
        detenerTimer();
        const bt = document.querySelector('[data-timer]');
        if (bt) bt.textContent = 'Iniciar';
      }
    }, 1000);
    ctx.render();
    return true;
  }
  return false;
}
