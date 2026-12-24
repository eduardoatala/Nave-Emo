/**
 * Capa de almacenamiento. Es el unico modulo que sabe donde se guardan los datos.
 *
 * Hoy usa localStorage (mismas claves que el prototipo). La interfaz ya es
 * asincrona para poder pasar a IndexedDB, y mas adelante a SQLite con
 * Capacitor, cambiando solo este archivo.
 */

const CLAVES = {sesiones: 'egn.sesiones', catalogo: 'egn.catalogo', registros: 'egn.registros', comentarios: 'egn.comentarios'};

/** Lee y parsea una clave; devuelve el valor por defecto si no existe o falla. */
function leer(clave, porDefecto) {
  try {
    const v = localStorage.getItem(clave);
    return v ? JSON.parse(v) : porDefecto;
  } catch (e) {
    return porDefecto;
  }
}

/** Serializa y guarda una clave. Lanza un error claro si el navegador lo impide. */
function escribir(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch (e) {
    throw new Error('Este navegador no permite guardar datos (modo privado o sin espacio).');
  }
}

/** @returns {Promise<object[]>} sesiones en orden cronologico */
export async function listarSesiones() {
  return leer(CLAVES.sesiones, []);
}

/** Agrega una sesion terminada al historial. */
export async function guardarSesion(sesion) {
  const todas = leer(CLAVES.sesiones, []);
  todas.push(sesion);
  escribir(CLAVES.sesiones, todas);
}

/** @returns {Promise<object|null>} catalogo editado por el usuario, si existe */
export async function leerCatalogo() {
  return leer(CLAVES.catalogo, null);
}

/** Guarda el catalogo editado por el usuario. */
export async function guardarCatalogo(cat) {
  escribir(CLAVES.catalogo, cat);
}

/** Borra el catalogo editado (vuelve al de data/catalogo.json). */
export async function borrarCatalogo() {
  try { localStorage.removeItem(CLAVES.catalogo); } catch (e) { /* sin almacenamiento: no hay nada que borrar */ }
}

/**
 * Registros persistentes de un proceso (pasos de tipo "registro").
 * @returns {Promise<object>} objeto {clave del paso: [entradas]}
 */
export async function leerRegistros(procesoId) {
  return leer(CLAVES.registros, {})[procesoId] || {};
}

/** Reemplaza los registros persistentes de un proceso. */
export async function guardarRegistros(procesoId, registros) {
  const todos = leer(CLAVES.registros, {});
  todos[procesoId] = registros;
  escribir(CLAVES.registros, todos);
}

/**
 * Comentarios de revision (version de revision para la psicologa).
 * Cada uno: {id, fecha, tipo: 'duda'|'forma'|'estructura', texto, contexto, enviado: fecha|null}.
 * @returns {Promise<object[]>} comentarios en orden cronologico
 */
export async function listarComentarios() {
  return leer(CLAVES.comentarios, []);
}

/** Agrega un comentario de revision. */
export async function guardarComentario(comentario) {
  const todos = leer(CLAVES.comentarios, []);
  todos.push(comentario);
  escribir(CLAVES.comentarios, todos);
}

/** Reemplaza la lista completa de comentarios (marcar enviados, borrar uno). */
export async function guardarComentarios(lista) {
  escribir(CLAVES.comentarios, lista);
}

/** @returns {Promise<object>} todos los datos del usuario, para respaldo */
export async function exportar() {
  return {
    formato: 'navegador-emocional',
    fecha: new Date().toISOString(),
    sesiones: leer(CLAVES.sesiones, []),
    registros: leer(CLAVES.registros, {}),
    catalogo: leer(CLAVES.catalogo, null),
    comentarios: leer(CLAVES.comentarios, [])
  };
}
