/**
 * Pruebas de las funciones puras de la app. Corren en el navegador (no hay Node):
 * abrir http://localhost:8000/pruebas.html con el servidor local levantado.
 *
 * Cada prueba muestra [OK] o [ERROR] con el detalle de lo esperado y lo obtenido.
 * Usan el catalogo real (data/catalogo.json), asi que tambien verifican los datos.
 */
import {recomendar, ultimoPeor, fuePeor, siguienteProceso, efectividad} from './recomendador.js';
import {preguntaAcotar, responderAcotar, secuenciaAcotar} from './motor.js';
import {validarCatalogo} from './catalogo.js';

const resultados = [];

/** Registra una prueba: compara obtenido y esperado como JSON. */
function igual(nombre, obtenido, esperado) {
  const a = JSON.stringify(obtenido), b = JSON.stringify(esperado);
  resultados.push({nombre, ok: a === b, detalle: a === b ? '' : `esperado ${b}, obtenido ${a}`});
}

/** Ejecuta una funcion de prueba; si lanza un error, lo registra como fallo. */
function prueba(nombre, fn) {
  try {
    fn();
  } catch (e) {
    resultados.push({nombre, ok: false, detalle: `error: ${e.message}`});
  }
}

/** Sesion de prueba con los campos que usa el recomendador. */
const ses = (proceso, inicio, fin, tema = 'trabajo', estado = 'completa') => ({proceso, inicio, fin, tema, estado});

/** Numero de proceso de un resultado de siguienteProceso (o null). */
const num = r => r ? [r.p.numero, r.fueraDeRango] : null;

/** Aplica una serie de respuestas al paso "acotar" desde el estado vacio. */
const acotar = (paso, respuestas) => respuestas.reduce((e, n) => responderAcotar(paso, e, n), {});

function correr(cat) {
  prueba('catalogo: valido y version 3', () => {
    igual('catalogo: sin errores de validacion', validarCatalogo(cat), []);
    igual('catalogo: version 3', cat.version, 3);
    igual('catalogo: los 22 procesos tienen "cuando"', cat.procesos.filter(p => !p.cuando?.length).map(p => p.numero), []);
  });

  prueba('recomendar: orden ascendente y dentro del rango', () => {
    for (let n = 1; n <= 22; n++) {
      const nums = recomendar(n, {cat, sesiones: [], tema: ''}).map(r => r.p.numero);
      const ordenados = [...nums].sort((a, b) => a - b);
      const fuera = recomendar(n, {cat, sesiones: [], tema: ''}).filter(r => n < r.p.min || n > r.p.max).length;
      igual(`recomendar nivel ${n}: ascendente, no vacio y en rango`, [nums.length > 0, nums, fuera], [true, ordenados, 0]);
    }
  });

  prueba('recomendar: el historial no cambia el orden', () => {
    const sesiones = [ses('tapete', 10, 3), ses('tapete', 10, 2)];
    const sin = recomendar(10, {cat, sesiones: [], tema: 'trabajo'}).map(r => r.p.numero);
    const con = recomendar(10, {cat, sesiones, tema: 'trabajo'}).map(r => r.p.numero);
    igual('recomendar: mismo orden con y sin historial', con, sin);
  });

  prueba('criterio igual o peor', () => {
    igual('fuePeor: mejor (10 -> 8) no es peor', fuePeor(ses('x', 10, 8)), false);
    igual('fuePeor: igual (10 -> 10) no es peor', fuePeor(ses('x', 10, 10)), false);
    igual('fuePeor: peor (10 -> 12) es peor', fuePeor(ses('x', 10, 12)), true);
    igual('fuePeor: discontinuada es peor aunque marque igual', fuePeor(ses('x', 10, 10, 'trabajo', 'discontinuada')), true);
    igual('ultimoPeor: ultima igual -> null', ultimoPeor([ses('pivotar', 12, 14), ses('rueda', 12, 12)], 'trabajo'), null);
    igual('ultimoPeor: ultima peor -> su proceso', ultimoPeor([ses('pivotar', 12, 10), ses('rueda', 12, 13)], 'trabajo'), 'rueda');
    igual('ultimoPeor: solo cuenta el mismo tema', ultimoPeor([ses('rueda', 12, 13, 'plata')], 'trabajo'), null);
    const chips = recomendar(12, {cat, sesiones: [ses('rueda', 12, 13)], tema: 'trabajo'});
    igual('recomendar: chip "mismo" en el proceso peor', chips.find(r => r.p.id === 'rueda').f.fallo, 'mismo');
    igual('recomendar: chip "mayor" en los de numero mayor', chips.find(r => r.p.numero === 18).f.fallo, 'mayor');
  });

  prueba('efectividad: discontinuadas aparte (P2)', () => {
    igual('efectividad: sin sesiones -> null', efectividad('rueda', []), null);
    igual('efectividad: promedio solo de completas (10->8, 10->6) y 1 discontinuada (10->13)',
      efectividad('rueda', [ses('rueda', 10, 8), ses('rueda', 10, 6), ses('rueda', 10, 13, 'trabajo', 'discontinuada')]), {prom: 3, n: 2, disc: 1});
    igual('efectividad: solo discontinuadas -> prom null', efectividad('rueda', [ses('rueda', 10, 12, 'trabajo', 'discontinuada')]), {prom: null, n: 0, disc: 1});
    igual('efectividad: sesion sin estado (anterior a la fase 2) cuenta como completa',
      efectividad('rueda', [{proceso: 'rueda', inicio: 10, fin: 9}]), {prom: 1, n: 1, disc: 0});
  });

  prueba('siguienteProceso: casos y bordes', () => {
    igual('siguiente: #1 en nivel 3 -> #2 en rango', num(siguienteProceso(1, 3, cat)), [2, false]);
    igual('siguiente: salta los que no incluyen el nivel (#13 en 17 -> #14)', num(siguienteProceso(13, 17, cat)), [14, false]);
    igual('siguiente: #17 en 20 -> #19 (el #18 llega a 17)', num(siguienteProceso(17, 20, cat)), [19, false]);
    igual('siguiente: nivel 22 desde #6 -> #7', num(siguienteProceso(6, 22, cat)), [7, false]);
    igual('siguiente: nivel 1 desde #8, ninguno mayor en rango -> #9 fuera de rango', num(siguienteProceso(8, 1, cat)), [9, true]);
    igual('siguiente: #21 en nivel 5 -> #22 fuera de rango', num(siguienteProceso(21, 5, cat)), [22, true]);
    igual('siguiente: desde #22 no hay mayores -> null', siguienteProceso(22, 22, cat), null);
  });

  prueba('paso acotar', () => {
    const paso = cat.procesos.find(p => p.numero === 22).pasos.find(x => x.tipo === 'acotar');
    igual('acotar: empieza por los polos', preguntaAcotar(paso, {}), {tipo: 'polos'});
    igual('acotar: secuencia hacia 22', secuenciaAcotar(paso, 22), [10, 14, 17, 20]);
    igual('acotar: secuencia hacia 1 (espejada)', secuenciaAcotar(paso, 1), [13, 9, 6, 3]);
    igual('acotar: 22 y despues compara 22 con 10', preguntaAcotar(paso, acotar(paso, [22])), {tipo: 'par', polo: 22, otra: 10});
    igual('acotar: ejemplo del libro (22, 22, 14) -> tramo 12 a 16', preguntaAcotar(paso, acotar(paso, [22, 22, 14])), {tipo: 'tramo', niveles: [12, 13, 14, 15, 16]});
    igual('acotar: elige la primera de la secuencia (22, 10) -> 8 a 12', preguntaAcotar(paso, acotar(paso, [22, 10])), {tipo: 'tramo', niveles: [8, 9, 10, 11, 12]});
    igual('acotar: el tramo no incluye el polo (22, 22, 22, 22, 20) -> 18 a 21', preguntaAcotar(paso, acotar(paso, [22, 22, 22, 22, 20])), {tipo: 'tramo', niveles: [18, 19, 20, 21]});
    igual('acotar: siempre el polo 22 -> tramo 21 y 22', preguntaAcotar(paso, acotar(paso, [22, 22, 22, 22, 22])), {tipo: 'tramo', niveles: [21, 22]});
    igual('acotar: siempre el polo 1 -> tramo 1 y 2', preguntaAcotar(paso, acotar(paso, [1, 1, 1, 1, 1])), {tipo: 'tramo', niveles: [1, 2]});
    igual('acotar: marca el nivel final', acotar(paso, [22, 22, 14, 15]).nivel, 15);
    igual('acotar: ignora un nivel fuera del tramo', acotar(paso, [22, 22, 14, 20]).nivel, null);
  });
}

/** Muestra los resultados en la pagina. */
function mostrar() {
  const fallas = resultados.filter(r => !r.ok).length;
  document.getElementById('resumen').innerHTML = fallas
    ? `<span class="error">[ERROR] ${fallas} de ${resultados.length} pruebas fallaron.</span>`
    : `<span class="ok">[OK] ${resultados.length} pruebas pasaron.</span>`;
  document.getElementById('salida').innerHTML = resultados.map(r =>
    `<pre class="${r.ok ? 'ok' : 'error'}">${r.ok ? '[OK]' : '[ERROR]'} ${r.nombre}${r.detalle ? '\n    ' + r.detalle : ''}</pre>`).join('');
}

/** Carga el catalogo real y corre las pruebas; si no puede, lo informa. */
async function iniciar() {
  try {
    const r = await fetch('data/catalogo.json', {cache: 'no-cache'});
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    correr(await r.json());
  } catch (e) {
    resultados.push({nombre: 'carga del catalogo', ok: false, detalle: `${e.message}. Abrí la página desde el servidor local.`});
  }
  mostrar();
}

iniciar();
