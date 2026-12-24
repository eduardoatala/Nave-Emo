/**
 * Carga y validacion del catalogo (niveles y procesos).
 *
 * El catalogo base vive en data/catalogo.json. El usuario puede guardar una
 * version editada (vista Catalogo); esa version se usa solo si es valida y no
 * es anterior a la del archivo base.
 * En la version de revision la vista Catalogo es de solo lectura: un catalogo
 * editado antes se sigue respetando y se puede descartar desde esa vista. La
 * edicion vuelve con el modo administrador (fase 4).
 */
import {ESPECIFICACION_TIPOS} from './motor.js';

const URL_CATALOGO = 'data/catalogo.json';

/** Tipos de paso cuyas respuestas se guardan bajo una clave (key). */
const TIPOS_CON_CLAVE = Object.entries(ESPECIFICACION_TIPOS).filter(([, campos]) => campos.includes('key')).map(([t]) => t);

/**
 * Valida un catalogo y devuelve la lista de errores (vacia si es valido).
 * No corta en el primer error: junta todos para mostrarlos juntos.
 * @param {object} c catalogo
 * @returns {string[]}
 */
export function validarCatalogo(c) {
  const err = [];
  if (!c || typeof c !== 'object') return ['El catálogo no es un objeto JSON.'];
  if (!Array.isArray(c.niveles)) err.push('Falta la lista "niveles".');
  if (!Array.isArray(c.procesos)) err.push('Falta la lista "procesos".');
  if (err.length) return err;

  const ns = c.niveles.map(l => l.n);
  for (let n = 1; n <= 22; n++) if (!ns.includes(n)) err.push(`Falta el nivel ${n} en "niveles".`);
  for (const l of c.niveles) if (!l.nombre) err.push(`El nivel ${l.n} no tiene nombre.`);

  const ids = new Set();
  for (const p of c.procesos) {
    const quien = `Proceso "${p.id || p.nombre || '?'}"`;
    if (!p.id) err.push(`${quien}: falta "id".`);
    else if (ids.has(p.id)) err.push(`${quien}: el id está repetido.`);
    ids.add(p.id);
    if (!p.nombre) err.push(`${quien}: falta "nombre".`);
    const enEscala = x => Number.isInteger(x) && x >= 1 && x <= 22;
    if (!enEscala(p.min) || !enEscala(p.max)) err.push(`${quien}: "min" y "max" deben ser enteros de 1 a 22.`);
    else if (p.min > p.max) err.push(`${quien}: "min" (${p.min}) es mayor que "max" (${p.max}).`);
    if (p.cuando !== undefined && (!Array.isArray(p.cuando) || p.cuando.some(x => typeof x !== 'string' || !x.trim()))) err.push(`${quien}: "cuando" debe ser una lista de textos no vacíos.`);
    if (!Array.isArray(p.pasos) || !p.pasos.length) { err.push(`${quien}: no tiene pasos.`); continue; }

    const claves = new Set();
    p.pasos.forEach((paso, i) => {
      const donde = `${quien}, paso ${i + 1}`;
      const requeridos = ESPECIFICACION_TIPOS[paso.tipo];
      if (!requeridos) { err.push(`${donde}: tipo desconocido "${paso.tipo}".`); return; }
      for (const campo of requeridos) if (paso[campo] === undefined || paso[campo] === '') err.push(`${donde} (${paso.tipo}): falta "${campo}".`);
      if (TIPOS_CON_CLAVE.includes(paso.tipo) && paso.key) {
        if (claves.has(paso.key)) err.push(`${donde}: la clave "${paso.key}" ya se usó en otro paso.`);
        claves.add(paso.key);
      }
      if (paso.tipo === 'rueda' && paso.centro && !claves.has(paso.centro)) err.push(`${donde}: el centro "${paso.centro}" debe ser la clave de un paso anterior.`);
      if (paso.tipo === 'registro' && Array.isArray(paso.campos)) {
        for (const campo of paso.campos) if (!campo.k || !campo.etiqueta) err.push(`${donde}: cada campo de "registro" necesita "k" y "etiqueta".`);
        if (paso.total && !paso.campos.some(x => x.k === paso.total && x.tipo === 'numero')) err.push(`${donde}: "total" debe nombrar un campo de tipo numero.`);
      }
      if (paso.tipo === 'acotar' && paso.polos !== undefined && paso.secuencia !== undefined) {
        const polos = Array.isArray(paso.polos) ? paso.polos.map(x => x?.n) : [];
        if (polos.length !== 2 || !polos.every(enEscala) || polos[0] === polos[1] || paso.polos.some(x => !x.texto)) {
          err.push(`${donde}: "polos" deben ser dos niveles distintos de 1 a 22, cada uno con "texto".`);
        } else if (!Array.isArray(paso.secuencia) || !paso.secuencia.every(x => enEscala(x) && x > Math.min(...polos) && x < Math.max(...polos))) {
          err.push(`${donde}: "secuencia" debe tener niveles entre los dos polos.`);
        }
      }
      if (paso.tipo === 'reevaluar' && i !== p.pasos.length - 1) err.push(`${donde}: "reevaluar" debe ser el último paso.`);
    });
    if (p.pasos[p.pasos.length - 1].tipo !== 'reevaluar') err.push(`${quien}: el último paso debe ser "reevaluar".`);
  }
  return err;
}

/**
 * Carga el catalogo vigente.
 * @param {object} almacen modulo de almacenamiento
 * @returns {Promise<{cat: object, base: object, aviso: string}>}
 */
export async function cargarCatalogo(almacen) {
  let base;
  try {
    const r = await fetch(URL_CATALOGO, {cache: 'no-cache'});
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    base = await r.json();
  } catch (e) {
    throw new Error(`No se pudo leer ${URL_CATALOGO} (${e.message}). Si abriste el archivo con doble clic, abrí la app desde un servidor local.`);
  }
  const errBase = validarCatalogo(base);
  if (errBase.length) throw new Error('El catálogo base tiene errores:\n' + errBase.join('\n'));

  const guardado = await almacen.leerCatalogo();
  if (!guardado) return {cat: base, base, aviso: ''};
  if ((guardado.version || 0) < base.version) {
    return {cat: base, base, aviso: `Tu catálogo editado era de una versión anterior (${guardado.version || 1}); se usa el nuevo (${base.version}).`};
  }
  const errGuardado = validarCatalogo(guardado);
  if (errGuardado.length) return {cat: base, base, aviso: 'Tu catálogo editado tiene errores y no se usó: ' + errGuardado[0]};
  return {cat: guardado, base, aviso: ''};
}
