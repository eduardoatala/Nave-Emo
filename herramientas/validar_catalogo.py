"""Valida data/catalogo.json con las mismas reglas que js/catalogo.js y lo compara
con el libro original (fuente primaria) y con el cuaderno (fuente secundaria).

Uso: uv run --no-project python herramientas/validar_catalogo.py
"""
import json
import re
import sys

# Copia de ESPECIFICACION_TIPOS de js/motor.js (mantener sincronizado).
ESPEC = {
    "info": ["texto"], "texto": ["key", "prompt"], "lista": ["key", "prompt", "n"],
    "temporizador": ["segundos", "texto"], "rueda": ["key", "centro", "n"],
    "calificar": ["key", "prompt"], "porques": ["key", "prompt", "n"],
    "columnas": ["key", "izq", "der", "n"], "nivel": ["key", "prompt"],
    "escalon": ["key", "rondas"], "registro": ["key", "prompt", "campos"], "reevaluar": [],
    "acotar": ["key", "prompt", "polos", "secuencia"],
}

# Version de catalogo que espera esta herramienta.
VERSION = 3

# Nombres confirmados por el usuario (Doc/Cotejo_original.md, D-14 y D-15).
NOMBRES_NIVEL = {
    4: "Expectativa positiva / Creencia", 13: "Duda", 14: "Preocupación", 15: "Culpar / Reproche",
    17: "Enojo", 21: "Inseguridad / Culpa / Sentirse sin valor",
    22: "Temor / Duelo / Depresión / Desesperación / Impotencia",
}
NOMBRES_PROCESO = {
    18: "Imaginar la emoción deseada",
    19: "Liberar la resistencia para quedar libre de deudas",
}

# Rangos del cuaderno (salida de temp/extraer_rangos.py), por numero de proceso.
RANGOS_LIBRO = {1: (1, 5), 2: (1, 5), 3: (1, 5), 4: (1, 8), 5: (1, 16), 6: (1, 22), 7: (1, 22),
                8: (1, 10), 9: (2, 6), 10: (2, 11), 11: (4, 11), 12: (4, 16), 13: (4, 17),
                14: (4, 17), 15: (6, 16), 16: (8, 17), 17: (8, 17), 18: (9, 17), 19: (10, 22),
                20: (10, 17), 21: (10, 22), 22: (17, 22)}

# Libro original (PDF en ingles), extraido con herramientas/extraer_pdf.py: numero -> (titulo, pagina del PDF, min, max).
ORIGINAL = {
    1: ("The Rampage of Appreciation", 67, 1, 5), 2: ("The Magical Creation Box", 70, 1, 5),
    3: ("The Creative Workshop", 72, 1, 5), 4: ("Virtual Reality", 76, 1, 8),
    5: ("The Prosperity Game", 80, 1, 16), 6: ("The Process of Meditation", 82, 1, 22),
    7: ("Evaluating Dreams", 86, 1, 22), 8: ("The Book of Positive Aspects", 89, 1, 10),
    9: ("Scripting", 92, 2, 6), 10: ("The Place Mat Process", 94, 2, 11),
    11: ("Segment Intending", 96, 4, 11), 12: ("Wouldn't It Be Nice If...?", 99, 4, 16),
    13: ("Which Thought Feels Better?", 101, 4, 17),
    14: ("The Process of Clearing Clutter for Clarity", 104, 4, 17),
    15: ("The Wallet Process", 107, 6, 16), 16: ("Pivoting", 109, 8, 17),
    17: ("The Focus Wheel Process", 112, 8, 17), 18: ("Finding the Feeling-Place", 116, 9, 17),
    19: ("Releasing Resistance to Become Free of Debt", 118, 10, 22),
    20: ("Turning It Over to the Manager", 121, 10, 17),
    21: ("Reclaiming One's Natural State of Health", 122, 10, 22),
    22: ("Moving Up the Emotional Scale", 126, 17, 22),
}

# Escala de Guia Emocional del original (p. 57).
ESCALA_ORIGINAL = {
    1: "Joy/Knowledge/Empowerment/Freedom/Love/Appreciation", 2: "Passion",
    3: "Enthusiasm/Eagerness/Happiness", 4: "Positive Expectation/Belief", 5: "Optimism",
    6: "Hopefulness", 7: "Contentment", 8: "Boredom", 9: "Pessimism",
    10: "Frustration/Irritation/Impatience", 11: "Overwhelment", 12: "Disappointment",
    13: "Doubt", 14: "Worry", 15: "Blame", 16: "Discouragement", 17: "Anger", 18: "Revenge",
    19: "Hatred/Rage", 20: "Jealousy", 21: "Insecurity/Guilt/Unworthiness",
    22: "Fear/Grief/Depression/Despair/Powerlessness",
}


def comparar_original(c):
    """Compara cada proceso y cada nivel con el original. Imprime una linea por item y devuelve las fallas."""
    fallas = 0
    for p in sorted(c["procesos"], key=lambda x: x["numero"]):
        titulo, pag, mn, mx = ORIGINAL[p["numero"]]
        problemas = []
        if (p["min"], p["max"]) != (mn, mx):
            problemas.append(f"rango {p['min']}-{p['max']} vs original {mn}-{mx}")
        if p.get("original") != titulo:
            problemas.append(f"titulo '{p.get('original')}' vs '{titulo}'")
        if f"Original, p. {pag}" not in p.get("fuente", ""):
            problemas.append(f"fuente sin 'Original, p. {pag}'")
        estado = "[ERROR]" if problemas else "[OK]"
        print(f"{estado} #{p['numero']:>2} {p['id']}: " + ("; ".join(problemas) if problemas else f"coincide con el original (p. {pag})"))
        fallas += bool(problemas)
    for nivel in c["niveles"]:
        esperado = ESCALA_ORIGINAL[nivel["n"]]
        if nivel.get("original") != esperado:
            print(f"[ERROR] nivel {nivel['n']}: original '{nivel.get('original')}' vs '{esperado}'")
            fallas += 1
    return fallas


def validar(c):
    """Devuelve la lista de errores del catalogo (misma logica que validarCatalogo)."""
    err = []
    ns = [l["n"] for l in c["niveles"]]
    err += [f"Falta el nivel {n}" for n in range(1, 23) if n not in ns]
    ids = set()
    for p in c["procesos"]:
        quien = f"Proceso {p.get('id')}"
        if p["id"] in ids:
            err.append(f"{quien}: id repetido")
        ids.add(p["id"])
        if not (1 <= p["min"] <= p["max"] <= 22):
            err.append(f"{quien}: rango invalido")
        claves = set()
        for i, paso in enumerate(p["pasos"]):
            req = ESPEC.get(paso["tipo"])
            if req is None:
                err.append(f"{quien} paso {i+1}: tipo desconocido {paso['tipo']}")
                continue
            err += [f"{quien} paso {i+1}: falta {k}" for k in req if paso.get(k) in (None, "")]
            if "key" in req and paso.get("key"):
                if paso["key"] in claves:
                    err.append(f"{quien} paso {i+1}: clave repetida {paso['key']}")
                claves.add(paso["key"])
            if paso["tipo"] == "rueda" and paso["centro"] not in claves:
                err.append(f"{quien} paso {i+1}: centro sin paso previo")
            if paso["tipo"] == "acotar":
                polos = [x.get("n") for x in paso.get("polos", [])]
                if len(polos) != 2 or len(set(polos)) != 2 or not all(isinstance(n, int) and 1 <= n <= 22 for n in polos) \
                        or not all(x.get("texto") for x in paso["polos"]):
                    err.append(f"{quien} paso {i+1}: polos invalidos")
                elif not all(min(polos) < n < max(polos) for n in paso.get("secuencia", [])):
                    err.append(f"{quien} paso {i+1}: secuencia fuera de los polos")
            if paso["tipo"] == "reevaluar" and i != len(p["pasos"]) - 1:
                err.append(f"{quien}: reevaluar no es el ultimo")
        if p["pasos"][-1]["tipo"] != "reevaluar":
            err.append(f"{quien}: falta reevaluar al final")
        cuando = p.get("cuando")
        if not isinstance(cuando, list) or not cuando or not all(isinstance(x, str) and x.strip() for x in cuando):
            err.append(f"{quien}: falta \"cuando\" (lista de textos no vacia)")
        for paso in p["pasos"]:
            for txt in (paso.get("texto", ""),):
                for m in re.findall(r"\{[^}]*\}", txt):
                    if not re.fullmatch(r"\{dia(\*\d+)?\}", m):
                        err.append(f"{quien}: plantilla desconocida {m}")
    return err


def main():
    """Ejecuta las verificaciones e imprime [OK] o [ERROR] por cada una."""
    c = json.load(open("data/catalogo.json", encoding="utf-8"))
    fallas = 0
    errores = validar(c)
    for e in errores:
        print(f"[ERROR] {e}")
    fallas += len(errores)
    print(f"[OK] estructura: {len(c['procesos'])} procesos, {len(c['niveles'])} niveles" if not errores else "[ERROR] estructura")

    if c.get("version") != VERSION:
        print(f"[ERROR] version {c.get('version')} (se espera {VERSION})")
        fallas += 1
    fallas_nombres = 0
    for nivel in c["niveles"]:
        if nivel["n"] in NOMBRES_NIVEL and nivel["nombre"] != NOMBRES_NIVEL[nivel["n"]]:
            print(f"[ERROR] nivel {nivel['n']}: '{nivel['nombre']}' vs confirmado '{NOMBRES_NIVEL[nivel['n']]}' (D-14)")
            fallas_nombres += 1
    for p in c["procesos"]:
        if p["numero"] in NOMBRES_PROCESO and p["nombre"] != NOMBRES_PROCESO[p["numero"]]:
            print(f"[ERROR] #{p['numero']}: '{p['nombre']}' vs confirmado '{NOMBRES_PROCESO[p['numero']]}' (D-15)")
            fallas_nombres += 1
    if not fallas_nombres:
        print("[OK] nombres confirmados (D-14 y D-15)")
    fallas += fallas_nombres

    nums = sorted(p["numero"] for p in c["procesos"])
    if nums != list(range(1, 23)):
        print(f"[ERROR] numeros de proceso: {nums}")
        fallas += 1
    fallas_cuaderno = 0
    for p in c["procesos"]:
        if (p["min"], p["max"]) != RANGOS_LIBRO[p["numero"]]:
            print(f"[ERROR] #{p['numero']} {p['id']}: {p['min']}-{p['max']} vs cuaderno {RANGOS_LIBRO[p['numero']]}")
            fallas_cuaderno += 1
    if not fallas_cuaderno:
        print("[OK] los 22 rangos coinciden con el cuaderno")
    fallas += fallas_cuaderno
    print("--- Cotejo con el libro original ---")
    fallas += comparar_original(c)
    print("---")

    for n in range(1, 23):
        cand = [p["numero"] for p in c["procesos"] if p["min"] <= n <= p["max"]]
        if not cand:
            print(f"[ERROR] nivel {n} sin procesos")
            fallas += 1
    cobertura = {n: len([p for p in c["procesos"] if p["min"] <= n <= p["max"]]) for n in range(1, 23)}
    print(f"[OK] procesos por nivel: {cobertura}")

    etq = set(c["etiquetas"])
    for p in c["procesos"]:
        for t in p.get("temas", []):
            if t not in etq:
                print(f"[ERROR] #{p['numero']}: tema '{t}' sin etiqueta definida")
                fallas += 1
    print("[OK] temas" if not fallas else f"[ERROR] {fallas} fallas")
    sys.exit(1 if fallas else 0)


if __name__ == "__main__":
    main()
