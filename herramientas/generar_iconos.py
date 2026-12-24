"""
Genera los iconos de la PWA (fase 5): icons/icono-192.png, icons/icono-512.png y
icons/icono-maskable-512.png.

Dibujo: una escalera de cinco escalones que sube hacia la derecha, con los colores
de la escala emocional de la app (frio abajo, calido arriba; misma formula que
color() en js/util.js), sobre el fondo oscuro de la app.

La version "maskable" deja el dibujo dentro de la zona segura (circulo del 80 %)
porque Android recorta el icono con la forma que use cada fabricante.

Uso: uv run --no-project --with pillow python herramientas/generar_iconos.py
"""
import colorsys
import sys
from pathlib import Path

try:
    from PIL import Image, ImageDraw
except ImportError:
    print("[ERROR] Falta Pillow. Ejecutar con: uv run --no-project --with pillow python herramientas/generar_iconos.py")
    sys.exit(1)

RAIZ = Path(__file__).resolve().parent.parent
DESTINO = RAIZ / "icons"
FONDO = (19, 20, 28)  # --bg oscuro de css/app.css (#13141c)
# Niveles de la escala que representan los escalones, de abajo (frio) hacia arriba (calido).
NIVELES = [22, 17, 12, 7, 1]


def color_nivel(n: int) -> tuple[int, int, int]:
    """Color RGB del nivel n con la formula HSL de color() en js/util.js."""
    t = (n - 1) / 21
    h = (42 + t * 205) / 360
    s = (78 - t * 25) / 100
    l = (50 - t * 14) / 100
    r, g, b = colorsys.hls_to_rgb(h, l, s)
    return round(r * 255), round(g * 255), round(b * 255)


def dibujar(lado: int, margen: float, redondeo: float) -> Image.Image:
    """
    Dibuja el icono cuadrado de `lado` px.
    margen: fraccion del lado que queda libre alrededor del dibujo.
    redondeo: radio de las esquinas del fondo como fraccion del lado (0 = cuadrado).
    """
    img = Image.new("RGBA", (lado, lado), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, lado - 1, lado - 1], radius=int(lado * redondeo), fill=FONDO)
    x0, x1 = lado * margen, lado * (1 - margen)
    y0, y1 = lado * margen, lado * (1 - margen)
    k = len(NIVELES)
    ancho = (x1 - x0) / k
    alto = (y1 - y0) / k
    sep = lado * 0.012  # separacion entre escalones
    for i, n in enumerate(NIVELES):
        # Escalon i: columna i, apoyada en el piso, con altura (i + 1) escalones.
        izq = x0 + i * ancho + sep / 2
        der = x0 + (i + 1) * ancho - sep / 2
        arriba = y1 - (i + 1) * alto
        d.rounded_rectangle([izq, arriba, der, y1], radius=int(ancho * 0.18), fill=color_nivel(n))
    return img


def main() -> None:
    """Genera los tres archivos de icono."""
    DESTINO.mkdir(exist_ok=True)
    dibujar(192, 0.18, 0.22).save(DESTINO / "icono-192.png")
    dibujar(512, 0.18, 0.22).save(DESTINO / "icono-512.png")
    # Maskable: fondo a sangre (sin redondeo) y dibujo dentro del circulo seguro.
    dibujar(512, 0.27, 0).save(DESTINO / "icono-maskable-512.png")
    print("[OK] icons/icono-192.png, icons/icono-512.png, icons/icono-maskable-512.png")


if __name__ == "__main__":
    main()
