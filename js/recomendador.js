/**
 * Recomendador de procesos. Funciones puras: reciben datos y devuelven
 * resultados, sin tocar el DOM ni el almacenamiento (se prueban en el
 * navegador con pruebas.html).
 *
 * Criterio del libro (Original, p. 65-66): los procesos aplicables a un nivel
 * se ofrecen de menor a mayor numero. Si despues de unos minutos no te sentis
 * igual o mejor, se deja el proceso y se pasa al siguiente de numero mayor.
 * El historial y el tema solo agregan informacion; no cambian el orden.
 */

/**
 * Efectividad simple de un proceso para mostrar en el historial.
 *
 * P2 (usuario, 2026-12-23): el promedio usa solo las sesiones completas; las
 * discontinuadas se cuentan aparte para que la senal de alerta siga visible.
 * Las sesiones anteriores a la fase 2 no tienen estado y cuentan como completas.
 *
 * @returns {{prom: number|null, n: number, disc: number}|null}
 *   prom escalones subidos en promedio en las completas (null si no hay completas)
 *   n    cantidad de sesiones completas
 *   disc cantidad de sesiones discontinuadas
 *   null si el proceso no tiene ninguna sesion cerrada
 */
export function efectividad(id, sesiones) {
  const cerradas = sesiones.filter(x => x.proceso === id && x.fin != null);
  if (!cerradas.length) return null;
  const s = cerradas.filter(x => x.estado !== 'discontinuada');
  return {
    prom: s.length ? s.reduce((a, x) => a + (x.inicio - x.fin), 0) / s.length : null,
    n: s.length,
    disc: cerradas.length - s.length
  };
}

/**
 * Clave de comparacion de un tema: sin mayusculas, acentos ni espacios de mas.
 * "Trabajo" y "trabajo " son el mismo tema. Es la misma `clave` prevista para
 * los temas de la fase 3.
 */
export const claveTema = t => String(t ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().replace(/\s+/g, ' ');

/**
 * Sesiones ya registradas en un tema, para avisar que se continua en el mismo historial.
 * @returns {{n: number, ultima: object}|null} null si el tema esta vacio o es nuevo
 */
export function historialDelTema(sesiones, tema) {
  const clave = claveTema(tema);
  if (!clave) return null;
  const ss = sesiones.filter(x => claveTema(x.tema) === clave);
  return ss.length ? {n: ss.length, ultima: ss.at(-1)} : null;
}

/**
 * Temas ya usados que se parecen al escrito: comparten una etiqueta del catalogo
 * ("empleo" y "trabajo"). Solo se sugieren; no se unen solos, porque cada tema
 * puede tener una emocion distinta (Original, p. 42 y p. 56).
 * @returns {string[]} nombres, del usado mas recientemente al mas antiguo
 */
export function temasParecidos(sesiones, tema, etiquetas = {}) {
  const etqs = etiquetasDelTema(tema, etiquetas);
  const vistos = new Set([claveTema(tema), '']);
  const res = [];
  for (const x of sesiones.slice().reverse()) {
    const clave = claveTema(x.tema);
    if (vistos.has(clave)) continue;
    vistos.add(clave);
    if ([...etiquetasDelTema(x.tema, etiquetas)].some(e => etqs.has(e))) res.push(x.tema);
  }
  return res;
}

/**
 * Etiquetas de tema que aparecen en el texto libre del usuario.
 * @param {string} tema texto escrito por el usuario
 * @param {object} etiquetas {etiqueta: [palabras clave]} del catalogo
 * @returns {Set<string>}
 */
export function etiquetasDelTema(tema, etiquetas = {}) {
  const palabras = String(tema || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/);
  const sinTilde = w => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const res = new Set();
  for (const [etq, claves] of Object.entries(etiquetas)) {
    if (claves.some(c => palabras.includes(sinTilde(c)))) res.add(etq);
  }
  return res;
}

/**
 * True si una sesion termino peor de lo que empezo. En la escala un numero
 * mayor es una emocion mas pesada, asi que "peor" es fin > inicio. Una sesion
 * discontinuada en el control tambien cuenta como peor. Igual cuenta como exito
 * (Original, p. 66).
 */
export function fuePeor(x) {
  return x.estado === 'discontinuada' || (x.fin != null && x.fin > x.inicio);
}

/**
 * Proceso de la ultima sesion sobre el mismo tema, si en ella te sentiste peor.
 * El libro indica que, si un proceso no ayuda, se pase a uno de numero mayor.
 * @returns {string|null} id del proceso que no ayudo
 */
export function ultimoPeor(sesiones, tema) {
  const t = claveTema(tema);
  const delTema = sesiones.filter(x => x.fin != null && claveTema(x.tema) === t);
  const ult = delTema[delTema.length - 1];
  return ult && fuePeor(ult) ? ult.proceso : null;
}

/** True si el usuario marco el nivel 22 en al menos 3 de sus ultimas 5 sesiones. */
export function nivel22Seguido(sesiones) {
  return sesiones.slice(-5).filter(x => x.inicio === 22 || x.fin === 22).length >= 3;
}

/**
 * Siguiente proceso a probar cuando el actual no ayudo (Original, p. 66).
 *
 * Devuelve el primer proceso de numero mayor que `actual` cuyo rango incluye
 * `nivel`. Si no queda ninguno en rango, el primero de numero mayor aunque su
 * rango no incluya el nivel, marcado con fueraDeRango (la vista muestra un aviso).
 * Si no hay ningun proceso de numero mayor, devuelve null.
 *
 * @param {number} actual numero del proceso que no ayudo (1-22)
 * @param {number} nivel nivel en que se siente la persona ahora (1-22)
 * @param {object} cat catalogo vigente (cat.procesos: {numero, min, max, ...})
 * @returns {{p: object, fueraDeRango: boolean}|null}
 */
export function siguienteProceso(actual, nivel, cat) {
  // Se ordena porque el catalogo es editable y no garantiza el orden de los procesos.
  const mayores = cat.procesos.filter(p => p.numero > actual).sort((a, b) => a.numero - b.numero);
  if (!mayores.length) return null;
  const enRango = mayores.find(p => nivel >= p.min && nivel <= p.max);
  return enRango ? {p: enRango, fueraDeRango: false} : {p: mayores[0], fueraDeRango: true};
}

/**
 * Procesos aplicables a un nivel, de menor a mayor numero.
 * @param {number} nivel nivel actual (1-22)
 * @param {{cat: object, sesiones: object[], tema: string}} datos
 * @returns {{p: object, ef: object|null, f: {tema: boolean, fallo: string|null}}[]}
 *   f.tema  true si el proceso tiene una etiqueta que coincide con el tema escrito
 *   f.fallo 'mismo' si es el proceso con el que te sentiste peor la ultima vez en
 *           este tema, 'mayor' si su numero es mayor que el de ese proceso, null si no aplica
 */
export function recomendar(nivel, {cat, sesiones, tema}) {
  const etqTema = etiquetasDelTema(tema, cat.etiquetas);
  const idPeor = ultimoPeor(sesiones, tema);
  const numPeor = idPeor ? cat.procesos.find(p => p.id === idPeor)?.numero : null;
  return cat.procesos
    .filter(p => nivel >= p.min && nivel <= p.max)
    .sort((a, b) => a.numero - b.numero)
    .map(p => ({
      p,
      ef: efectividad(p.id, sesiones),
      f: {
        tema: (p.temas || []).some(t => etqTema.has(t)),
        fallo: idPeor == null ? null : p.id === idPeor ? 'mismo' : (p.numero > numPeor ? 'mayor' : null)
      }
    }));
}
