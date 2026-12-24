/**
 * Punto de entrada: estado de la app, navegacion y eventos.
 * Orquesta los demas modulos; no contiene logica de ningun proceso.
 */
import * as almacen from './almacen.js';
import {cargarCatalogo, validarCatalogo} from './catalogo.js';
import * as motor from './motor.js';
import * as vistas from './vistas.js';
import {hoy} from './util.js';

const $ = s => document.querySelector(s);

/** Datos cargados: catalogo vigente, catalogo base, sesiones y aviso de carga. */
const d = {cat: null, base: null, sesiones: [], aviso: ''};

/** Estado de navegacion. ses = sesion en curso; res = ultima sesion terminada. */
const st = {vista: 'inicio', tema: '', nivel: null, ses: null, res: null, verTodos: false};

/** Contexto que el motor necesita para persistir y redibujar. */
const ctxMotor = {render, hoy, guardarRegistros: (id, reg) => almacen.guardarRegistros(id, reg)};

const procesoDe = id => d.cat.procesos.find(p => p.id === id);

/** Dibuja la pantalla que corresponde al estado actual. */
function render() {
  const v = st.ses ? 'sesion' : st.vista;
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-current', String(!st.ses && b.dataset.vista === st.vista)));
  const vistas_ = {sesion: vistas.vSesion, resultado: vistas.vResultado, historial: vistas.vHistorial, catalogo: vistas.vCatalogo};
  $('#app').innerHTML = (vistas_[v] || vistas.vInicio)(st, d);
  if (st.ses) motor.despuesDeRender(procesoDe(st.ses.proceso).pasos[st.ses.paso], st.ses);
}

/** Muestra un mensaje en el elemento #msg de la vista actual. */
function msg(t) {
  const m = $('#msg');
  if (m) m.textContent = t;
}

/** Copia texto al portapapeles e informa el resultado. */
function copiar(t) {
  navigator.clipboard?.writeText(t).then(() => msg('Copiado.'), () => msg('No se pudo copiar.'));
}

/** Empieza una sesion de un proceso desde un nivel. */
async function empezar(id, nivel) {
  motor.detenerTimer();
  const previas = d.sesiones.filter(x => x.proceso === id).length;
  st.ses = {id: Date.now(), proceso: id, paso: 0, inicio: nivel, actual: nivel, dia: previas + 1, resp: {}, tmp: {}, reg: await almacen.leerRegistros(id)};
  st.vista = 'inicio';
  render();
  scrollTo(0, 0);
}

/**
 * Cierra la sesion con el nivel final y la guarda en el historial.
 * estado: 'discontinuada' si la persona respondio "peor" en el control, 'completa' si no.
 * controles: respuestas al control "igual o mejor" durante la sesion.
 * inicioElegido: nivel de la pantalla principal, si el paso "acotar" lo reemplazo.
 * fueraDeRango: true si el inicio no esta en el rango del proceso (P1: la persona
 *   eligio seguir igual), para que el historial lo muestre a quien lo revise.
 */
async function terminar(fin) {
  const s = st.ses;
  const p = procesoDe(s.proceso);
  const reg = {id: s.id, fecha: hoy(), tema: st.tema.trim(), proceso: s.proceso, inicio: s.inicio, fin, resp: s.resp,
    estado: s.discontinuar ? 'discontinuada' : 'completa', controles: s.controles || []};
  if (s.inicioElegido != null && s.inicioElegido !== s.inicio) reg.inicioElegido = s.inicioElegido;
  if (p && (s.inicio < p.min || s.inicio > p.max)) reg.fueraDeRango = true;
  try {
    await almacen.guardarSesion(reg);
  } catch (e) {
    alert(e.message);
    return;
  }
  d.sesiones.push(reg);
  motor.detenerTimer();
  st.res = reg; st.ses = null; st.nivel = fin; st.vista = 'resultado';
  render();
  scrollTo(0, 0);
}

document.addEventListener('input', e => {
  const t = e.target;
  if (t.matches('[data-tema]')) { st.tema = t.value; return; }
  if (st.ses) motor.manejarInput(t, st.ses, procesoDe(st.ses.proceso).pasos[st.ses.paso]);
});

document.addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b) return;
  const ds = b.dataset;
  if (ds.vista) {
    if (st.ses && !confirm('¿Salir del proceso? Lo que escribiste en esta sesión se pierde.')) return;
    motor.detenerTimer();
    st.ses = null; st.vista = ds.vista;
    render(); scrollTo(0, 0);
    return;
  }
  if (ds.nivel) {
    st.nivel = +ds.nivel; st.verTodos = false;
    render();
    $('.meta')?.scrollIntoView({behavior: 'smooth', block: 'start'});
    return;
  }
  if (ds.verTodos !== undefined) { st.verTodos = !st.verTodos; render(); return; }
  if (ds.empezar) { await empezar(ds.empezar, st.nivel); return; }
  if (ds.seguir) { await empezar(ds.seguir, st.res.fin); return; }

  const s = st.ses;
  if (s) {
    if (ds.cancelar !== undefined) { motor.detenerTimer(); st.ses = null; render(); return; }
    if (ds.atras !== undefined) { motor.detenerTimer(); s.paso--; render(); return; }
    if (ds.sig !== undefined) { motor.detenerTimer(); s.paso++; s.timer = null; render(); scrollTo(0, 0); return; }
    if (ds.fin) { await terminar(+ds.fin); return; }
    if (ds.control) {
      // Control "igual o mejor" (Original, p. 66): "peor" pasa a la pantalla de discontinuar.
      (s.controles = s.controles || []).push({paso: s.paso, resp: ds.control, hora: hoy()});
      if (ds.control === 'peor') { motor.detenerTimer(); s.discontinuar = true; }
      render();
      if (s.discontinuar) scrollTo(0, 0);
      return;
    }
    if (ds.controlVolver !== undefined) { s.discontinuar = false; render(); return; }
    if (ds.acotarOtros) {
      // P1: el nivel acotado esta fuera del rango del proceso y la persona elige ver
      // los procesos de su nivel. La sesion se descarta sin guardarse (no hubo practica).
      motor.detenerTimer();
      st.ses = null; st.nivel = +ds.acotarOtros; st.verTodos = false; st.vista = 'inicio';
      render();
      $('.meta')?.scrollIntoView({behavior: 'smooth', block: 'start'});
      return;
    }
    if (await motor.manejarClick(ds, s, procesoDe(s.proceso).pasos[s.paso], ctxMotor)) return;
  }

  if (ds.copiarHist !== undefined) { copiar(JSON.stringify(await almacen.exportar(), null, 2)); return; }
  if (ds.catCopiar !== undefined) { copiar($('#catJson').value); return; }
  if (ds.catReset !== undefined) {
    await almacen.borrarCatalogo();
    d.cat = d.base;
    render(); msg('Catálogo original restaurado.');
    return;
  }
  if (ds.catGuardar !== undefined) {
    let c;
    try { c = JSON.parse($('#catJson').value); } catch (err) { msg('No se guardó: el JSON no es válido (' + err.message + ').'); return; }
    const errores = validarCatalogo(c);
    if (errores.length) { msg('No se guardó. Errores:\n' + errores.join('\n')); return; }
    try {
      await almacen.guardarCatalogo(c);
      d.cat = c;
      msg('Guardado.');
    } catch (err) {
      d.cat = c;
      msg('Se aplicó, pero no se pudo guardar: ' + err.message);
    }
  }
});

/** Arranque: carga catalogo y sesiones; si falla, muestra el error. */
async function iniciar() {
  try {
    Object.assign(d, await cargarCatalogo(almacen));
    d.sesiones = await almacen.listarSesiones();
    render();
  } catch (e) {
    $('#app').innerHTML = vistas.vError(e.message);
  }
}

iniciar();
