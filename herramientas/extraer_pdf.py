"""Extrae del libro original (PDF en ingles) el texto y los datos de cada proceso.

Uso (desde la raiz del proyecto):
    uv run --no-project --with pymupdf python herramientas/extraer_pdf.py datos/Ask_And_It_Is_Given_pdf.pdf

Salidas (material de trabajo interno, no se publica):
    temp/original.md   texto completo con marcas "=== p. N ===" por pagina.
    temp/original.json por proceso: numero, titulo, pagina, rango (min, max),
                       bullets "When you want to..." y texto completo de la seccion.

Se usa PyMuPDF porque pypdf parte las palabras ("t he") con la fuente del PDF.
"""
import json
import re
import sys
from pathlib import Path

import pymupdf

# Nombres de la escala (Original, p. 57) para convertir el rango textual en numeros.
ESCALA = {
    1: "Joy", 2: "Passion", 3: "Enthusiasm", 4: "Positive Expectation", 5: "Optimism",
    6: "Hopefulness", 7: "Contentment", 8: "Boredom", 9: "Pessimism", 10: "Frustration",
    11: "Overwhelment", 12: "Disappointment", 13: "Doubt", 14: "Worry", 15: "Blame",
    16: "Discouragement", 17: "Anger", 18: "Revenge", 19: "Hatred", 20: "Jealousy",
    21: "Insecurity", 22: "Fear",
}

# Encabezado de proceso: "Process #1" seguido del titulo en la linea siguiente.
RE_PROCESO = re.compile(r"Process\s*#\s*(\d{1,2})\b")
# Rango: "...ranging somewhere between: (1) Joy/... and (5) Optimism."
RE_RANGO = re.compile(r"between:?\s*\((\d{1,2})\)(.*?)and\s*\((\d{1,2})\)", re.S)


def limpiar(texto):
    """Normaliza comillas y espacios raros que deja la extraccion."""
    texto = texto.replace("\u2019", "'").replace("\u201c", '"').replace("\u201d", '"')
    texto = texto.replace("\u2014", " - ").replace("\u2013", "-")
    return texto


def paginas(ruta):
    """Devuelve la lista de textos de pagina (indice 0 = pagina 1 del PDF)."""
    doc = pymupdf.open(ruta)
    return [limpiar(p.get_text()) for p in doc]


def secciones_de_procesos(textos):
    """Ubica el inicio de cada proceso y corta el texto hasta el proceso siguiente.

    Solo toma como inicio la primera aparicion de "Process #N" que este al comienzo
    de una linea despues de la pagina del indice (las menciones dentro del texto
    corrido, como "past the number of Process #12", no estan al inicio de linea).
    """
    marcas = []  # (numero, pagina, posicion global)
    completo, inicios = "", []
    for i, t in enumerate(textos):
        inicios.append(len(completo))
        completo += t + "\n"
    for m in re.finditer(r"(?m)^\s*Process\s*#\s*(\d{1,2})\b", completo):
        n = int(m.group(1))
        if any(x[0] == n for x in marcas):
            continue
        pag = max(i for i, ini in enumerate(inicios) if ini <= m.start(1)) + 1  # start(1): el \s* puede empezar en la pagina anterior
        if pag < 10:  # descarta el indice
            continue
        marcas.append((n, pag, m.start()))
    marcas.sort(key=lambda x: x[2])
    secciones = []
    for j, (n, pag, ini) in enumerate(marcas):
        fin = marcas[j + 1][2] if j + 1 < len(marcas) else len(completo)
        # El ultimo proceso termina donde empieza la parte final del libro, si se detecta.
        secciones.append((n, pag, completo[ini:fin]))
    return secciones


def datos_proceso(n, pag, texto):
    """Extrae titulo, rango y bullets de una seccion de proceso."""
    lineas = [l.strip() for l in texto.splitlines() if l.strip()]
    # El titulo sigue al numero en la misma linea y puede continuar en la siguiente
    # (por ejemplo "The Prosperity" / "Game") hasta "When to Use This Process".
    titulo = re.sub(r"^Process\s*#\s*\d+\s*:?\s*", "", lineas[0])
    if len(lineas) > 1 and not lineas[1].startswith(("When to Use", "Current Emotional")):
        titulo += " " + lineas[1]
    plano = re.sub(r"\s+", " ", texto)
    rango = None
    m = RE_RANGO.search(plano)
    if m:
        rango = [int(m.group(1)), int(m.group(3))]
    # Bullets "When ..." entre el titulo y el bloque del rango.
    corte = plano.find("Current Emotional Set-Point Range")
    previo = plano[:corte] if corte > 0 else plano[:3000]
    bullets = [b.strip(" .") for b in re.findall(r"[\u2022\u25aa?]\s*(When[^\u2022\u25aa?]+)", previo)]
    return {
        "numero": n,
        "titulo": titulo,
        "pagina": pag,
        "rango": rango,
        "cuando": bullets,
        "texto": plano,
    }


def main():
    """Punto de entrada: genera temp/original.md y temp/original.json."""
    if len(sys.argv) != 2:
        print("[ERROR] Uso: extraer_pdf.py <ruta del PDF>")
        sys.exit(1)
    ruta = Path(sys.argv[1])
    if not ruta.exists():
        print(f"[ERROR] No existe el archivo: {ruta}")
        sys.exit(1)
    textos = paginas(ruta)
    salida = Path("temp")
    with open(salida / "original.md", "w", encoding="utf-8") as f:
        for i, t in enumerate(textos, 1):
            f.write(f"\n=== p. {i} ===\n{t}")
    procesos = [datos_proceso(*s) for s in secciones_de_procesos(textos)]
    with open(salida / "original.json", "w", encoding="utf-8") as f:
        json.dump(procesos, f, ensure_ascii=False, indent=1)
    print(f"[OK] paginas: {len(textos)}  procesos detectados: {len(procesos)}")
    for p in procesos:
        estado = "[OK]" if p["rango"] else "[ERROR]"
        print(f"{estado} #{p['numero']:>2} p.{p['pagina']:>3} rango={p['rango']} "
              f"cuando={len(p['cuando'])} titulo={p['titulo'][:50]}")


if __name__ == "__main__":
    main()
