/**
 * Apoyo del paso "temporizador": sonido suave al terminar y pantalla encendida
 * mientras corre. La cuenta en si la lleva motor.js.
 *
 * El sonido se genera en el momento (Web Audio): no hay archivo de audio que
 * descargar y funciona sin conexion. Si el navegador no permite el sonido o
 * mantener la pantalla encendida, el cronometro sigue andando sin ellos.
 */

/** Notas del aviso (Hz) y segundo en que empieza cada una: dos tonos suaves. */
const NOTAS = [[528, 0], [660, 0.45]];
const DURACION_NOTA = 1.8;
const VOLUMEN = 0.18;

let audio = null;
let bloqueo = null;
let encendida = false;

/**
 * Segundos que faltan para una hora de fin. Se calcula con el reloj y no
 * restando de a uno, porque el celular frena los temporizadores en segundo plano.
 * @param {number} finEn hora de fin en milisegundos
 * @param {number} ahora hora actual en milisegundos
 * @returns {number} segundos restantes, nunca menos de 0
 */
export const restante = (finEn, ahora) => Math.max(0, Math.ceil((finEn - ahora) / 1000));

/**
 * Prepara el sonido. Hay que llamarla desde un toque de la persona (Iniciar):
 * los navegadores no dejan sonar una pagina que nadie toco.
 */
export function prepararSonido() {
  try {
    audio = audio || new AudioContext();
    audio.resume().catch(e => console.warn('[ERROR] Sonido no disponible:', e.message));
  } catch (e) {
    console.warn('[ERROR] Sonido no disponible:', e.message);
  }
}

/** Toca el aviso de fin: entrada gradual y apagado lento, para no sobresaltar. */
export function sonar() {
  if (!audio) return;
  for (const [hz, desde] of NOTAS) {
    const t = audio.currentTime + desde;
    const tono = audio.createOscillator(), vol = audio.createGain();
    tono.frequency.value = hz;
    vol.gain.setValueAtTime(0.0001, t);
    vol.gain.exponentialRampToValueAtTime(VOLUMEN, t + 0.08);
    vol.gain.exponentialRampToValueAtTime(0.0001, t + DURACION_NOTA);
    tono.connect(vol).connect(audio.destination);
    tono.start(t);
    tono.stop(t + DURACION_NOTA);
  }
}

/** Pide el bloqueo de pantalla; si ya no hace falta cuando llega, lo suelta. */
async function pedirBloqueo() {
  if (!navigator.wakeLock || document.visibilityState !== 'visible') return;
  try {
    const nuevo = await navigator.wakeLock.request('screen');
    if (!encendida) { await nuevo.release(); return; }
    bloqueo = nuevo;
  } catch (e) {
    console.warn('[ERROR] No se pudo mantener la pantalla encendida:', e.message);
  }
}

/** Mantiene la pantalla encendida (true) o la deja apagarse normalmente (false). */
export function mantenerPantalla(si) {
  if (si === encendida) return;
  encendida = si;
  if (si) { pedirBloqueo(); return; }
  bloqueo?.release().catch(() => { /* ya estaba liberado */ });
  bloqueo = null;
}

// El sistema suelta el bloqueo al cambiar de app: al volver se pide de nuevo.
document.addEventListener('visibilitychange', () => { if (encendida) pedirBloqueo(); });
