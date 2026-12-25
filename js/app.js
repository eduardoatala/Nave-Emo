/**
 * Punto de entrada: estado de la app, navegacion y eventos.
 * Orquesta los demas modulos; no contiene logica de ningun proceso.
 */
import * as almacen from './almacen.js';
import {cargarCatalogo} from './catalogo.js';
import * as motor from './motor.js';
import * as vistas from './vistas.js';
import {hoy} from './util.js';
import {accionAtras, iniciarAtras} from './navegacion.js';
import {contextoDe, dondeTexto, nuevoComentario, textoParaEnviar} from './revision.js';

const $ = s => document.querySelector(s);

/** Datos cargados: catalogo vigente, catalogo base, sesiones, comentarios de revision y aviso de carga. */
const d = {cat: null, base: null, sesiones: [], comentarios: [], aviso: ''};

/** Contexto del comentario que se esta escribiendo (se fija al abrir el dialogo). */
let ctxComentario = null;

/** Estado de navegacion. ses = sesion en curso; res = ultima sesion terminada. */
const st = {vista: 'inicio', tema: '', nivel: null, ses: null, res: null, verTodos: false};

/** Contexto que el motor necesita para persistir y redibujar. */
const ctxMotor = {render, hoy, guardarRegistros: (id, reg) => almacen.guardarRegistros(id, reg)};

const procesoDe = id => d.cat.procesos.find(p => p.id === id);

/** Dibuja la pantalla que corresponde al estado actual. */
function render() {
  const v = st.ses ? 'sesion' : st.vista;
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-current', String(!st.ses && b.dataset.vista === st.vista)));
  const vistas_ = {sesion: vistas.vSesion, resultado: vistas.vResultado, historial: vistas.vHistorial, catalogo: vistas.vCatalogo, revision: vistas.vRevision};
  $('#app').innerHTML = (vistas_[v] || vistas.vInicio)(st, d);
  $('#sesionBanda').hidden = !st.ses;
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

/**
 * Muestra un aviso breve que no depende de la vista (#toast de index.html).
 * @param {string} t texto
 * @param {boolean} [fijo] true para dejarlo hasta el proximo toque en la pantalla
 */
function toast(t, fijo = false) {
  const el = $('#toast');
  el.textContent = t;
  el.hidden = false;
  clearTimeout(toast.timer);
  if (!fijo) toast.timer = setTimeout(() => { el.hidden = true; }, 2500);
}

/** Vuelve al paso anterior de la sesion en curso. */
function pasoAnterior() {
  motor.detenerTimer();
  st.ses.paso--;
  st.ses.timer = null;
  render();
}

/** Pide confirmar la salida de una sesion en curso, porque se pierde lo escrito. */
const confirmarSalida = () => confirm('¿Salir del proceso? Lo que escribiste en esta sesión se pierde.');

/**
 * Atiende la flecha atras del celular (ver navegacion.js).
 * @returns {boolean} false si ya no queda adonde volver (el proximo "atras" sale)
 */
function atras() {
  const dlg = $('#dlgComentario');
  if (dlg.open) { dlg.close(); return true; }
  switch (accionAtras(st)) {
    case 'seguirProceso': st.ses.discontinuar = false; render(); return true;
    case 'pasoAnterior': pasoAnterior(); return true;
    case 'salirSesion':
      if (confirmarSalida()) { motor.detenerTimer(); st.ses = null; render(); }
      return true;
    case 'inicio': st.vista = 'inicio'; render(); scrollTo(0, 0); return true;
    default: toast('Tocá atrás otra vez para salir de la app.', true); return false;
  }
}

/**
 * Abre el dialogo "Comentar" con el contexto actual (o el de un proceso del
 * catalogo, si se toco "Comentar este proceso"). No redibuja la pantalla, asi
 * que una sesion en curso no pierde nada.
 */
function abrirComentario(procesoId) {
  ctxComentario = contextoDe(st, d.cat, procesoId);
  const dlg = $('#dlgComentario');
  dlg.innerHTML = vistas.formComentario(dondeTexto(ctxComentario));
  dlg.showModal();
  $('#comTexto').focus();
}

/** Valida y guarda el comentario del dialogo; ante un error lo muestra en el dialogo. */
async function guardarComentarioDialogo() {
  const form = $('#formComentario');
  let c;
  try {
    c = nuevoComentario({tipo: form.tipo.value, texto: form.texto.value, contexto: ctxComentario, fecha: hoy()});
    await almacen.guardarComentario(c);
  } catch (e) {
    $('#comMsg').textContent = e.message;
    return;
  }
  d.comentarios.push(c);
  $('#dlgComentario').close();
  if (!st.ses && st.vista === 'revision') render();
  toast('Comentario guardado.');
}

/**
 * Envia comentarios como texto: con el menu de compartir del celular si existe
 * (WhatsApp, mail...) y si no, copiandolos al portapapeles. Los que se enviaron
 * quedan marcados para no repetirlos en el proximo envio.
 * @param {boolean} todos true para reenviar todos; false para solo los nuevos
 */
async function enviarComentarios(todos) {
  const lista = todos ? d.comentarios : d.comentarios.filter(c => !c.enviado);
  if (!lista.length) { msg('No hay comentarios nuevos para enviar.'); return; }
  const texto = textoParaEnviar(lista, d.cat.version);
  let como;
  try {
    if (navigator.share) {
      await navigator.share({title: 'Comentarios de revisión', text: texto});
      como = 'Enviados.';
    } else {
      await navigator.clipboard.writeText(texto);
      como = 'Copiados: pegalos en WhatsApp o en un mail.';
    }
  } catch (e) {
    msg(e.name === 'AbortError' ? 'No se envió nada.' : 'No se pudo compartir ni copiar (' + e.message + ').');
    return;
  }
  const fecha = hoy();
  for (const c of lista) if (!c.enviado) c.enviado = fecha;
  try {
    await almacen.guardarComentarios(d.comentarios);
  } catch (e) {
    render(); msg(como + ' Pero no se pudo guardar la marca de enviados: ' + e.message);
    return;
  }
  render(); msg(como);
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
  if (t.closest('dialog')) return; // el dialogo "Comentar" lee sus campos al guardar
  if (t.matches('[data-tema]')) {
    // Se redibuja solo lo que depende del tema: el campo conserva el cursor.
    st.tema = t.value;
    $('#temaInfo').innerHTML = vistas.temaHTML(st, d);
    $('#recs').innerHTML = vistas.recomendacionesHTML(st, d);
    return;
  }
  if (st.ses) motor.manejarInput(t, st.ses, procesoDe(st.ses.proceso).pasos[st.ses.paso]);
});

// Un aviso fijo se va con el primer toque (en captura: antes de que el toque muestre otro).
document.addEventListener('click', () => { $('#toast').hidden = true; }, true);

// Recargar o cerrar la pagina con una sesion en curso (o un comentario a medio
// escribir) pide confirmacion. El gesto de deslizar para refrescar se anula en app.css.
window.addEventListener('beforeunload', e => {
  if (st.ses || $('#dlgComentario').open) e.preventDefault();
});

document.addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b) return;
  const ds = b.dataset;
  // Comentarios de revision: se atienden primero porque el boton y el dialogo
  // estan disponibles tambien durante una sesion en curso.
  if (ds.comentar !== undefined) { abrirComentario(); return; }
  if (ds.comentarProceso) { abrirComentario(ds.comentarProceso); return; }
  if (ds.comentarioCancelar !== undefined) { $('#dlgComentario').close(); return; }
  if (ds.comentarioGuardar !== undefined) { await guardarComentarioDialogo(); return; }
  if (ds.enviarComentarios !== undefined) { await enviarComentarios(false); return; }
  if (ds.enviarTodos !== undefined) { await enviarComentarios(true); return; }
  if (ds.borrarComentario) {
    if (!confirm('¿Borrar este comentario? No se puede deshacer.')) return;
    const lista = d.comentarios.filter(c => String(c.id) !== ds.borrarComentario);
    try {
      await almacen.guardarComentarios(lista);
    } catch (err) {
      msg('No se pudo borrar: ' + err.message);
      return;
    }
    d.comentarios = lista;
    render();
    return;
  }
  if (ds.vista) {
    if (st.ses && !confirmarSalida()) return;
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
  if (ds.temaUsar !== undefined) { st.tema = ds.temaUsar; render(); return; }
  if (ds.verTodos !== undefined) { st.verTodos = !st.verTodos; render(); return; }
  if (ds.empezar) { await empezar(ds.empezar, st.nivel); return; }
  if (ds.seguir) { await empezar(ds.seguir, st.res.fin); return; }

  const s = st.ses;
  if (s) {
    if (ds.cancelar !== undefined) { motor.detenerTimer(); st.ses = null; render(); return; }
    if (ds.atras !== undefined) { pasoAnterior(); return; }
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
  // Version de revision: el catalogo es de solo lectura. Solo queda descartar un
  // catalogo editado antes en este dispositivo. La edicion (antes un JSON crudo,
  // con validarCatalogo antes de guardar) vuelve con el modo administrador (fase 4).
  if (ds.catReset !== undefined) {
    await almacen.borrarCatalogo();
    d.cat = d.base;
    render(); msg('Catálogo publicado restaurado.');
    return;
  }
});

/**
 * Registra el service worker (sw.js) para que la app funcione sin conexion.
 * Si el navegador no lo permite, la app sigue andando con conexion.
 */
function registrarServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('sw.js').catch(e => console.warn('[ERROR] No se pudo registrar el modo sin conexión:', e.message));
}

/** Arranque: carga catalogo, sesiones y comentarios; si falla, muestra el error. */
async function iniciar() {
  registrarServiceWorker();
  iniciarAtras(atras);
  try {
    Object.assign(d, await cargarCatalogo(almacen));
    d.sesiones = await almacen.listarSesiones();
    d.comentarios = await almacen.listarComentarios();
    render();
  } catch (e) {
    $('#app').innerHTML = vistas.vError(e.message);
  }
}

iniciar();
