/**
 * Flecha atras del celular (y del navegador).
 *
 * La app es una sola pagina: sin esto, "atras" la cierra. Se agregan entradas de
 * reserva al historial del navegador y cada "atras" consume una, que la app
 * traduce a su propia navegacion.
 *
 * Las reservas se agregan solo con un toque de la persona, porque Chrome ignora
 * las que una pagina agrega por su cuenta. Una pagina tampoco puede cerrarse sola:
 * por eso la confirmacion de salida es "toca atras otra vez".
 */

/** Entradas de reserva: cuantos "atras" seguidos se atienden sin tocar la pantalla. */
const RESERVA = 15;

/**
 * Que hace "atras" segun el estado de la app (funcion pura).
 * @param {object} st estado de navegacion de app.js
 * @returns {'seguirProceso'|'pasoAnterior'|'salirSesion'|'inicio'|'avisarSalida'}
 */
export function accionAtras(st) {
  if (st.ses) {
    if (st.ses.discontinuar) return 'seguirProceso';
    return st.ses.paso > 0 ? 'pasoAnterior' : 'salirSesion';
  }
  return st.vista !== 'inicio' ? 'inicio' : 'avisarSalida';
}

/**
 * Empieza a atender "atras".
 * @param {() => boolean} alVolver se llama en cada "atras"; devuelve false si no
 *   queda adonde volver, y entonces el siguiente "atras" sale de la app
 */
export function iniciarAtras(alVolver) {
  let pos = history.state?.guarda ?? 0;
  let saltando = false;
  history.scrollRestoration = 'manual';
  if (history.state?.guarda == null) history.replaceState({guarda: 0}, '');

  // En captura, para reponer las reservas antes de que el toque cambie la pantalla.
  document.addEventListener('click', () => {
    while (pos < RESERVA) history.pushState({guarda: ++pos}, '');
  }, true);

  window.addEventListener('popstate', e => {
    const nueva = e.state?.guarda ?? 0;
    const haciaAtras = nueva < pos;
    pos = nueva;
    if (saltando) { saltando = false; return; }
    if (!haciaAtras) return;
    if (!alVolver() && pos > 0) {
      saltando = true;
      history.go(-pos);
    }
  });
}
