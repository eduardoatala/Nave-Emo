/**
 * Recomendador de procesos. Funciones puras: reciben datos y devuelven
 * resultados, sin tocar el DOM ni el almacenamiento (se pueden probar con node).
 */

/** Cuantas sesiones "imaginarias" con 0 escalones suavizan el promedio personal. */
const SUAVIZADO = 2;

/**
 * Efectividad simple de un proceso para mostrar en el historial.
 * @returns {{prom: number, n: number}|null} escalones subidos en promedio
 */
export function efectividad(id, sesiones) {
  const s = sesiones.filter(x => x.proceso === id && x.fin != null);
  return s.length ? {prom: s.reduce((a, x) => a + (x.inicio - x.fin), 0) / s.length, n: s.length} : null;
}

/**
 * Efectividad para ordenar: promedio suavizado (con pocas sesiones pesa poco)
 * y ponderado por cercania entre el nivel de cada sesion y el nivel actual.
 */
export function efectividadPonderada(id, sesiones, nivel) {
  let suma = 0, peso = 0;
  for (const x of sesiones) {
    if (x.proceso !== id || x.fin == null) continue;
    const w = 1 / (1 + Math.abs(x.inicio - nivel) / 3);
    suma += w * (x.inicio - x.fin);
    peso += w;
  }
  return {valor: suma / (peso + SUAVIZADO), peso};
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
 * Ultima sesion sin mejora sobre el mismo tema (si la mas reciente lo fue).
 * El libro indica que, si un proceso no ayuda, se pase a uno de numero mayor.
 * @returns {string|null} id del proceso que no ayudo
 */
export function ultimoSinMejora(sesiones, tema) {
  const t = String(tema || '').trim().toLowerCase();
  const delTema = sesiones.filter(x => x.fin != null && String(x.tema || '').trim().toLowerCase() === t);
  const ult = delTema[delTema.length - 1];
  return ult && ult.inicio - ult.fin <= 0 ? ult.proceso : null;
}

/** True si el usuario marco el nivel 22 en al menos 3 de sus ultimas 5 sesiones. */
export function nivel22Seguido(sesiones) {
  return sesiones.slice(-5).filter(x => x.inicio === 22 || x.fin === 22).length >= 3;
}

/**
 * Puntaje de un proceso candidato: mayor puntaje, mas arriba en la lista.
 *
 * @param {object} f criterios ya calculados para este proceso:
 *   f.ef         efectividad personal ponderada (escalones; 0 si nunca se uso)
 *   f.usos       cuanto pesan las sesiones previas (0 = nunca se uso cerca de este nivel)
 *   f.tema       true si el proceso tiene una etiqueta que coincide con el tema escrito
 *   f.ancho      tamano del rango (max - min + 1): 6 = especifico, 22 = generico
 *   f.fallo      'mismo' si es el proceso que no ayudo la ultima vez en este tema,
 *                'mayor' si su numero es mayor que el de ese proceso, null si no aplica
 * @returns {number}
 */
export function puntaje(f) {
  // TODO(human): combinar los criterios en un solo numero.
  return 0;
}

/**
 * Procesos recomendados para un nivel, ordenados por puntaje.
 * @param {number} nivel nivel actual (1-22)
 * @param {{cat: object, sesiones: object[], tema: string}} datos
 * @returns {{p: object, ef: object|null, f: object, puntaje: number}[]}
 */
export function recomendar(nivel, {cat, sesiones, tema}) {
  const etqTema = etiquetasDelTema(tema, cat.etiquetas);
  const idFallo = ultimoSinMejora(sesiones, tema);
  const numFallo = idFallo ? cat.procesos.find(p => p.id === idFallo)?.numero : null;
  return cat.procesos
    .filter(p => nivel >= p.min && nivel <= p.max)
    .map(p => {
      const ep = efectividadPonderada(p.id, sesiones, nivel);
      const f = {
        ef: ep.valor,
        usos: ep.peso,
        tema: (p.temas || []).some(t => etqTema.has(t)),
        ancho: p.max - p.min + 1,
        fallo: idFallo == null ? null : p.id === idFallo ? 'mismo' : (p.numero > numFallo ? 'mayor' : null)
      };
      return {p, ef: efectividad(p.id, sesiones), f, puntaje: puntaje(f)};
    })
    .sort((a, b) => (b.puntaje - a.puntaje) || (a.p.numero - b.p.numero));
}
