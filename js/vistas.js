/**
 * Vistas: cada funcion devuelve el HTML de una pantalla a partir del estado.
 * No guardan datos ni registran eventos (eso lo hace app.js).
 */
import {esc, color, corto, nivel} from './util.js';
import {recomendar, efectividad, nivel22Seguido, fuePeor, siguienteProceso, claveTema, historialDelTema, temasParecidos} from './recomendador.js';
import {renderPaso, ESPECIFICACION_TIPOS, GLOSARIO_TIPOS, describirPaso} from './motor.js';
import {TIPOS_COMENTARIO, dondeTexto} from './revision.js';

/** Guia de la version de revision (se lee en GitHub, tambien desde el celular). */
export const URL_GUIA = 'https://github.com/eduardoatala/Nave-Emo/blob/main/Doc/Guia_revision.md';

/** Cuantas recomendaciones se muestran antes de "Ver todos". */
const VISIBLES = 3;

/** Cuantos temas parecidos se sugieren como maximo. */
const MAX_PARECIDOS = 3;

const AVISO_BIENESTAR = `<div class="card aviso"><b>Antes de seguir.</b> Si esto viene durando o te pesa mucho, no te quedes solo con un ejercicio: hablá con alguien de confianza o con un profesional de salud mental. En una emergencia, llamá al 911.</div>`;

/** Escala completa como botones; attr es el data-atributo de la accion. */
export function escalaHTML(cat, sel, attr) {
  return `<div class="escala">${cat.niveles.map(l => `<button class="niv" style="--c:${color(l.n)}" ${attr}="${l.n}" aria-pressed="${sel === l.n}"><b>${l.n}</b><span>${esc(l.nombre)}</span></button>`).join('')}</div>`;
}

/** Nombre de un proceso con su numero: las recomendaciones hablan de "numero mayor". */
const conNumero = p => `#${p.numero} ${p.nombre}`;

/** Texto del contador de sesiones discontinuadas (P2: van aparte del promedio). */
const discTexto = k => `${k} discontinuada${k > 1 ? 's' : ''}`;

/**
 * Tarjeta de un proceso recomendado. Los chips son informativos: el orden de
 * las tarjetas lo decide el numero del proceso (Original, p. 65-66).
 */
function tarjetaProceso({p, ef, f}, accion) {
  const chips = [
    `<span class="chip">niveles ${p.min}–${p.max}</span>`,
    `<span class="chip">${p.minutos} min</span>`,
    p.frecuencia ? '<span class="chip">práctica</span>' : '',
    f?.tema ? '<span class="chip ok">para este tema</span>' : '',
    f?.fallo === 'mayor' ? '<span class="chip ok">número mayor</span>' : '',
    f?.fallo === 'mismo' ? '<span class="chip">la última vez te sentiste peor</span>' : '',
    ef?.n ? `<span class="chip">te sube ${ef.prom.toFixed(1)} en promedio (${ef.n})</span>` : '',
    ef?.disc ? `<span class="chip">${discTexto(ef.disc)}</span>` : ''
  ].join('');
  const cuando = p.cuando?.length ? `<details class="small"><summary>Cuándo usarlo</summary><ul>${p.cuando.map(c => `<li>${esc(c)}</li>`).join('')}</ul></details>` : '';
  return `<div class="card rec"><h3>${esc(conNumero(p))}</h3><div>${esc(p.resumen)}</div>
    ${p.frecuencia ? `<div class="mut small">${esc(p.frecuencia)}</div>` : ''}
    ${cuando}
    <div>${chips}</div>
    <div class="fila"><button class="pri" ${accion}="${esc(p.id)}">Empezar</button></div></div>`;
}

/**
 * Aviso bajo el campo Tema: si el tema ya tiene sesiones, que se continua en el
 * mismo historial; si es nuevo, los temas parecidos ya usados, para elegir.
 */
export function temaHTML(st, d) {
  const h = historialDelTema(d.sesiones, st.tema);
  if (h) {
    const x = h.ultima;
    return `<div class="card small"><b>Este tema ya tiene ${h.n} ${h.n > 1 ? 'sesiones' : 'sesión'}.</b> Lo que hagas se suma al mismo historial. Última: ${esc(x.fecha)}, ${x.inicio} → ${x.fin}.</div>`;
  }
  const parecidos = temasParecidos(d.sesiones, st.tema, d.cat.etiquetas).slice(0, MAX_PARECIDOS);
  if (!parecidos.length) return '';
  return `<div class="card small"><b>Se parece a un tema que ya usaste.</b> Tocalo para continuar en ese historial, o seguí así para empezar un tema nuevo.
    <div class="fila">${parecidos.map(t => `<button data-tema-usar="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>`;
}

/** Pantalla principal: tema, escala y recomendaciones. */
export function vInicio(st, d) {
  const n = st.nivel;
  let h = d.aviso ? `<div class="card aviso small">${esc(d.aviso)}</div>` : '';
  h += `<h1>¿Cómo te sentís ahora?</h1>
    <label for="tema">Tema</label>
    <input id="tema" data-tema placeholder="Ej.: el trabajo, la plata, una relación" value="${esc(st.tema)}">
    <div id="temaInfo">${temaHTML(st, d)}</div>
    <p class="mut small">Elegí la emoción que más se parece a lo que sentís sobre ese tema.</p>
    ${escalaHTML(d.cat, n, 'data-nivel')}
    <div id="recs">${recomendacionesHTML(st, d)}</div>`;
  return h;
}

/**
 * Meta y procesos para el nivel elegido (vacio si no hay nivel). Va aparte de
 * vInicio para actualizarse al cambiar el tema sin redibujar el campo.
 */
export function recomendacionesHTML(st, d) {
  const n = st.nivel;
  if (!n) return '';
  let h = '';
  const recs = recomendar(n, {cat: d.cat, sesiones: d.sesiones, tema: st.tema});
  const obj = [n - 1, n - 2, n - 3].filter(x => x >= 1);
  if (n === 22 || nivel22Seguido(d.sesiones)) h += AVISO_BIENESTAR;
  h += `<div class="card meta"><h3>Meta</h3>${obj.length ? `Subir uno a tres escalones: ${obj.map(x => `<b>${esc(corto(d.cat, x))}</b>`).join(', ')}.` : 'Ya estás arriba de todo: mantenelo.'}</div>
    <h2>Procesos para el nivel ${n}</h2>`;
  if (!recs.length) return h + `<p class="mut">No hay procesos cargados para este nivel. Revisá los rangos en Catálogo.</p>`;
  // El orden es el del libro; los procesos del tema se nombran aca aunque queden ocultos.
  const delTema = recs.filter(r => r.f.tema).map(r => `#${r.p.numero}`);
  h += `<p class="mut small">Van de menor a mayor número, como indica el libro (Original, p. 65-66).${delTema.length ? ` Relacionados con tu tema: <b>${delTema.join(', ')}</b>.` : ''}</p>`;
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
    <p class="mut small">Al marcarlo, la sesión se cierra y queda registrada en el historial. Después te ofrecemos el siguiente proceso.</p>
    ${escalaHTML(d.cat, null, 'data-fin')}
    <div class="fila"><button data-control-volver>Seguir con este proceso</button></div>`;
}

/** Pantalla de un paso de la sesion en curso. */
export function vSesion(st, d) {
  const s = st.ses, p = d.cat.procesos.find(x => x.id === s.proceso), paso = p.pasos[s.paso];
  let h = `<p class="mut small">${esc(st.tema || 'Sin tema')} · empezaste en ${s.inicio} (${esc(corto(d.cat, s.inicio))})${p.frecuencia ? ` · día ${s.dia}` : ''}</p>
    <h1>${esc(conNumero(p))}</h1>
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
  return `<h2>Siguiente proceso sugerido</h2>${aviso}` + tarjetaProceso({p: sig.p, ef: efectividad(sig.p.id, d.sesiones), f: null}, 'data-seguir');
}

/** Resultado al terminar una sesion. */
export function vResultado(st, d) {
  const x = st.res, dif = x.inicio - x.fin, p = d.cat.procesos.find(q => q.id === x.proceso);
  const peor = fuePeor(x);
  const titulo = x.estado === 'discontinuada' ? 'Lo dejaste a tiempo'
    : dif > 0 ? `Subiste ${dif} escalón${dif > 1 ? 'es' : ''}` : dif === 0 ? 'Te quedaste en el mismo nivel' : 'Bajaste un poco';
  // Regla del libro (Original, p. 66): igual o mejor es exito; peor lleva al siguiente de numero mayor.
  // El criterio para una bajada leve lo define la psicologa (Doc/Guia_revision.md);
  // mientras tanto la eleccion queda en la persona, con la sugerencia de consultar.
  const leve = x.estado === 'discontinuada' ? '' : 'Un proceso puede despertar una emoción algo más baja, y eso no siempre es un retroceso. ';
  const regla = peor ? `<p>${leve}Si después de unos minutos no te sentís igual o mejor, el libro sugiere dejar el proceso y probar el siguiente de número mayor.</p><p>Cómo seguir lo decidís vos. Si te acompaña un terapeuta, consultalo antes de continuar.</p>`
    : dif === 0 ? '<p>Sentirte igual también cuenta: no empeoraste. Lo que importa es encontrar algún alivio, aunque sea leve.</p>'
    : '<p>Un alivio leve ya es avance, y vino de tu propio esfuerzo.</p>';
  let seguir;
  if (peor) {
    seguir = siguienteHTML(x, p, d);
  } else {
    const recs = recomendar(x.fin, {cat: d.cat, sesiones: d.sesiones, tema: x.tema}).filter(r => r.p.id !== x.proceso).slice(0, 2);
    seguir = recs.length ? `<h2>Para seguir desde ${x.fin}</h2>` + recs.map(r => tarjetaProceso(r, 'data-seguir')).join('') : '';
  }
  const n = historialDelTema(d.sesiones, x.tema)?.n;
  return `<h1>${titulo}</h1>
    <p class="registrada" role="status"><b>Sesión registrada en el historial.</b>${n ? ` Tema "${esc(x.tema)}": ${n} ${n > 1 ? 'sesiones' : 'sesión'}.` : ''}</p>
    <div class="card"><span class="delta ${dif >= 0 ? 'up' : 'down'}">${x.inicio} → ${x.fin}</span> · ${esc(corto(d.cat, x.fin))}<br>
    <span class="mut small">${esc(p ? conNumero(p) : x.proceso)} · ${esc(x.tema || 'Sin tema')}</span></div>
    ${regla}
    ${x.fin === 22 || nivel22Seguido(d.sesiones) ? AVISO_BIENESTAR : ''}
    ${seguir}
    <div class="fila"><button data-vista="inicio">Volver</button><button data-vista="historial">Ver historial</button></div>`;
}

/** Historial: efectividad por proceso y sesiones por tema. */
export function vHistorial(st, d) {
  const s = d.sesiones.slice().reverse();
  if (!s.length) return `<h1>Historial</h1><p class="mut">Todavía no hay sesiones. Cuando termines un proceso aparece acá.</p>`;
  const nombre = id => { const p = d.cat.procesos.find(q => q.id === id); return p ? conNumero(p) : id; };
  const porProc = d.cat.procesos.map(p => ({p, ef: efectividad(p.id, d.sesiones)})).filter(x => x.ef);
  const max = Math.max(1, ...porProc.filter(x => x.ef.n).map(x => Math.abs(x.ef.prom)));
  // Un tema escrito con otras mayusculas o acentos es el mismo; se muestra como se escribio la ultima vez.
  const temas = [...new Set(s.map(x => claveTema(x.tema)))];
  // P2: el promedio y la barra salen de las sesiones completas; las discontinuadas van como contador aparte.
  const lineaProc = ({p, ef}) => {
    const prom = ef.n ? `${ef.prom >= 0 ? '+' : ''}${ef.prom.toFixed(1)} escalones (${ef.n} ${ef.n > 1 ? 'sesiones completas' : 'sesión completa'})` : 'sin sesiones completas';
    const disc = ef.disc ? ` · <span class="chip">${discTexto(ef.disc)}</span>` : '';
    const barra = ef.n ? `<div class="bar" style="width:${Math.max(3, Math.abs(ef.prom) / max * 100)}%;${ef.prom < 0 ? 'background:#c0392b' : ''}"></div>` : '';
    return `<div style="margin:10px 0"><div class="small"><b>${esc(conNumero(p))}</b> · ${prom}${disc}</div>${barra}</div>`;
  };
  return `<h1>Historial</h1>
    <h2>Qué te funciona</h2>
    ${porProc.map(lineaProc).join('')}
    <h2 style="margin-top:24px">Por tema</h2>
    ${temas.map(t => {
      const ss = s.filter(x => claveTema(x.tema) === t);
      return `<div class="card"><h3>${esc(ss[0].tema || 'Sin tema')}</h3><div class="hist">${ss.map(x => `<div class="small"><span class="delta ${x.inicio - x.fin >= 0 ? 'up' : 'down'}">${x.inicio} → ${x.fin}</span> · ${esc(nombre(x.proceso))}${x.estado === 'discontinuada' ? ' <span class="chip">discontinuada</span>' : ''}${x.fueraDeRango ? ' <span class="chip">fuera de rango</span>' : ''} <span class="mut">· ${esc(x.fecha)}</span></div>`).join('')}</div></div>`;
    }).join('')}
    <div class="fila"><button data-copiar-hist>Copiar datos (JSON)</button></div><p class="mut small" id="msg"></p>`;
}

/**
 * Como esta armado el metodo en la app: descripcion funcional del catalogo para
 * quien lo revisa (la psicologa), sin terminos de programacion.
 */
const comoEstaArmado = cat => `
  <p><b>La escala.</b> Tiene 22 niveles, del 1 (${esc(nivel(cat, 1).nombre)}) al 22 (${esc(nivel(cat, 22).nombre)}). La persona elige el nivel que más se parece a lo que siente <i>sobre un tema</i>, porque el lugar en la escala cambia según el tema (Original, p. 42 y p. 56).</p>
  <p><b>Los procesos.</b> Son los 22 del libro. Cada uno tiene su número, el nombre en castellano y el título original, el rango de niveles para el que está pensado, una duración aproximada, cuándo usarlo y las páginas del original y del cuaderno de donde sale.</p>
  <p><b>Los pasos.</b> Cada proceso se recorre en pasos de distintos tipos: leer una explicación, escribir, completar una lista, hacer una pausa con reloj, etc. (ver "Tipos de paso"). El último paso siempre es la reevaluación.</p>
  <p><b>La recomendación.</b> Al elegir un nivel, la app ofrece los procesos cuyo rango lo incluye, de menor a mayor número (Original, p. 65-66). Muestra ${VISIBLES} y el resto con "Ver los N procesos". Las marcas de cada tarjeta solo informan, no cambian el orden: "para este tema" (el tema escrito coincide con palabras clave del proceso; arriba de la lista se nombran todos los que coinciden), cuánto subió la persona en promedio con ese proceso y cuántas veces lo dejó.</p>
  <p><b>El control durante la sesión.</b> En cada paso la persona puede marcar si se siente "igual o mejor" o "peor" que al empezar. Igual cuenta como éxito. "Peor" lleva a dejar el proceso: marca su nivel y la app le sugiere el siguiente de número mayor (Original, p. 66). Cómo seguir lo decide la persona, si corresponde con su terapeuta.</p>
  <p><b>Al terminar.</b> La app compara el nivel final con el inicial, guarda la sesión en el historial (solo en el dispositivo) y sugiere cómo seguir. Las sesiones del mismo tema se juntan aunque cambien las mayúsculas o los acentos; si el tema se parece a otro ya usado, la app lo ofrece y la persona elige.</p>`;

/** Ficha de lectura de un proceso del catalogo, con su boton para comentarlo. */
function fichaProceso(p) {
  const cuando = p.cuando?.length ? `<h3>Cuándo usarlo</h3><ul>${p.cuando.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : '';
  const pasos = p.pasos.map(paso => {
    const x = describirPaso(paso);
    return `<li><b>${esc(x.titulo)}.</b>${x.detalle ? ` ${esc(x.detalle)}` : ''}</li>`;
  }).join('');
  return `<details class="card ficha"><summary><b>#${p.numero} · ${esc(p.nombre)}</b> <span class="mut small">· niveles ${p.min} a ${p.max}</span></summary>
    <p class="mut small">${esc(p.original)} · ${esc(p.fuente)}</p>
    <p>${esc(p.resumen)}</p>
    <div><span class="chip">${p.minutos} min</span>${p.frecuencia ? `<span class="chip">práctica: ${esc(p.frecuencia)}</span>` : ''}</div>
    ${p.aviso ? `<div class="card aviso small">${esc(p.aviso)}</div>` : ''}
    ${cuando}
    <h3>Pasos</h3><ol class="small">${pasos}</ol>
    <div class="fila"><button data-comentar-proceso="${esc(p.id)}">Comentar este proceso</button></div></details>`;
}

/**
 * Catalogo en modo lectura (version de revision): como esta armado el metodo,
 * la escala, los procesos con sus pasos y el glosario de tipos de paso.
 * La edicion vuelve con el modo administrador (fase 4).
 */
export function vCatalogo(st, d) {
  const c = d.cat;
  const editado = c !== d.base
    ? `<div class="card aviso small">Este dispositivo usa un catálogo editado, no el publicado.<div class="fila"><button data-cat-reset>Volver al catálogo publicado</button></div></div>` : '';
  const escala = c.niveles.slice().sort((a, b) => a.n - b.n).map(l =>
    `<li style="border-left:8px solid ${color(l.n)}"><b>${l.n}</b> ${esc(l.nombre)}${l.original ? ` <span class="mut">(${esc(l.original)})</span>` : ''}</li>`).join('');
  const glosario = Object.keys(ESPECIFICACION_TIPOS).map(t => `<li><b>${esc(t)}:</b> ${esc(GLOSARIO_TIPOS[t] || '(sin descripción)')}</li>`).join('');
  const procesos = c.procesos.slice().sort((a, b) => a.numero - b.numero).map(fichaProceso).join('');
  return `<h1>Catálogo</h1>
    <p>Así está cargado el método en la app (versión ${esc(c.version)}). Es de solo lectura: para proponer un cambio, usá <b>Comentar</b>; cada proceso tiene su propio botón.</p>
    <p class="mut small" id="msg"></p>
    ${editado}
    <details class="card" open><summary><b>Cómo está armado</b></summary>${comoEstaArmado(c)}</details>
    <details class="card"><summary><b>La escala</b> <span class="mut small">· 22 niveles</span></summary><ol class="lista-escala">${escala}</ol></details>
    <h2>Procesos</h2>
    ${procesos}
    <details class="card"><summary><b>Tipos de paso</b></summary><ul class="small">${glosario}</ul></details>`;
}

/**
 * Pantalla de la version de revision: como usarla, los comentarios guardados
 * y el envio. Los comentarios ya enviados se muestran atenuados.
 */
export function vRevision(st, d) {
  const cs = d.comentarios.slice().reverse();
  const nuevos = d.comentarios.filter(c => !c.enviado).length;
  const item = c => `<div class="card small${c.enviado ? ' enviado' : ''}">
    <div><span class="chip">${esc(TIPOS_COMENTARIO[c.tipo] || c.tipo)}</span><span class="mut">${esc(c.fecha)}${c.enviado ? ' · enviado' : ''}</span></div>
    <div class="mut">${esc(dondeTexto(c.contexto))}</div>
    <p class="pre">${esc(c.texto)}</p>
    <div class="fila"><button data-borrar-comentario="${c.id}">Borrar</button></div></div>`;
  return `<h1>Revisión</h1>
    <div class="card">
      <p>Esta es una versión para revisar el método. Usala como la usaría una persona y anotá todo lo que te llame la atención.</p>
      <ul class="small">
        <li>El botón <b>Comentar</b> (abajo a la derecha) está en todas las pantallas y guarda dónde estabas: pantalla, proceso, paso y nivel.</li>
        <li>Elegí si es una duda, un ajuste de forma (textos, nombres, orden de pantallas) o un ajuste estructural (rangos, pasos, criterio de recomendación).</li>
        <li>Cuando quieras, tocá <b>Enviar comentarios</b>: se comparten por WhatsApp, mail u otra app.</li>
        <li>Lo que registres queda solo en este celular.</li>
      </ul>
      <p class="small"><a href="${URL_GUIA}" target="_blank" rel="noopener">Guía completa de la revisión</a></p>
    </div>
    <div class="fila"><button class="pri" data-enviar-comentarios ${nuevos ? '' : 'disabled'}>Enviar comentarios${nuevos ? ` (${nuevos} nuevo${nuevos > 1 ? 's' : ''})` : ''}</button>
      ${d.comentarios.length ? '<button data-enviar-todos>Reenviar todos</button>' : ''}</div>
    <p class="mut small" id="msg"></p>
    <h2>Tus comentarios</h2>
    ${cs.length ? cs.map(item).join('') : '<p class="mut">Todavía no hay comentarios.</p>'}`;
}

/**
 * Formulario del dialogo "Comentar" (vive fuera de #app para no perderse al
 * redibujar). ctxTexto es la linea "Donde" que se va a guardar.
 */
export function formComentario(ctxTexto) {
  return `<form method="dialog" id="formComentario">
    <h2>Comentar</h2>
    <p class="mut small">Se guarda con: ${esc(ctxTexto)}</p>
    <fieldset class="tipos"><legend>Tipo</legend>
      ${Object.entries(TIPOS_COMENTARIO).map(([k, v], i) => `<label class="opcion"><input type="radio" name="tipo" value="${k}" ${i === 0 ? 'checked' : ''}> ${esc(v)}</label>`).join('')}
    </fieldset>
    <label for="comTexto">Comentario</label>
    <textarea id="comTexto" name="texto" placeholder="Qué viste, qué cambiarías y por qué"></textarea>
    <p class="small" id="comMsg" role="alert"></p>
    <div class="fila"><button type="button" data-comentario-cancelar>Cancelar</button><button type="button" class="pri" data-comentario-guardar>Guardar</button></div>
  </form>`;
}

/** Pantalla de error fatal (catalogo ilegible). */
export function vError(mensaje) {
  return `<h1>No se pudo abrir la app</h1><pre class="card aviso small">${esc(mensaje)}</pre>`;
}
