/**
 * Utilidades compartidas por los modulos de la app (sin estado ni acceso al DOM).
 */

/** Escapa un valor para insertarlo en HTML. */
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/** Color de un nivel de la escala: calido arriba (1), frio abajo (22). */
export const color = n => {
  const t = (n - 1) / 21;
  return `hsl(${Math.round(42 + t * 205)} ${Math.round(78 - t * 25)}% ${Math.round(50 - t * 14)}%)`;
};

/** Devuelve el nivel n del catalogo, o un marcador si no existe. */
export const nivel = (cat, n) => cat.niveles.find(x => x.n === n) || {n, nombre: '?'};

/** Primera palabra del nombre de un nivel ("Frustracion / Irritacion" -> "Frustracion"). */
export const corto = (cat, n) => nivel(cat, n).nombre.split(' / ')[0];

/** Fecha y hora local en formato AAAA-MM-DD HH:MM. */
export const hoy = () => {
  const d = new Date(), z = x => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`;
};

/** Numero con separador de miles local. */
export const numero = x => Number(x || 0).toLocaleString('es-AR');
