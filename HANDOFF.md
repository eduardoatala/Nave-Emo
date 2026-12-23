# HANDOFF - Resumen Tecnico de Sesion
**Fecha:** 2026-12-22 (PAPITOPC, casa)
**Rama:** claude_dev
**Sesion:** 3 - puesta a punto de casa y del cambio de PC (libros en `datos/` por el respaldo cifrado)

## Objetivo
Dejar casa lista y el cambio de PC afinado: los libros (privados, con derechos de autor) viajan en el RAR cifrado dentro de `datos/`, fuera de git; `Doc/` va a git sin nada privado. El objetivo del proyecto sigue igual: alinear la app con el libro original para la revision de una psicologa conductual.

## Estado actual
- **Hecho:**
  - `data/catalogo.json` (version 2) con los 22 procesos y los rangos verificados contra el cuaderno y el original. Cada proceso tiene `fuente` "Original, p. N; Cuaderno, p. M" y `original` (titulo exacto); cada nivel tiene `original` (nombre en ingles).
  - App en modulos ES (`js/`, `css/`, `index.html`), con 5 tipos de paso nuevos. El prototipo esta en `Extras/prototipo_index.html`.
  - Fase 1 del plan: `Doc/Cotejo_original.md`, `herramientas/validar_catalogo.py` todo en [OK] y `herramientas/extraer_pdf.py`.
- **Sin probar:** la app no se abrio en el navegador y el JS no se ejecuto (no hay Node).
- **Respaldo:** configurado y verificado (`backup_sesion.py ultimo` encuentra la carpeta de Drive), todavia sin RAR: el primero lo genera el trabajo al cerrar, con los libros en `datos/`.
- **Falta:** fases 2 a 6 del plan (`Doc/Plan_fidelidad_admin_docs.md`).

## Archivos modificados en esta sesion
- `.gitignore`: excluye `datos/` (antes excluia los dos libros dentro de `Doc/`).
- `.claude/sesion.json`: respaldo activo, carpeta `${NAVEEMO_BACKUP_DIR:-J:/Mi unidad/Nave-Emo_sesiones}` y `datos` agregado al contenido del RAR.
- `CLAUDE.md`, `Doc/README.md`, `Doc/Cotejo_original.md`, `Doc/Evaluacion_metodo.md`, `Doc/Plan_fidelidad_admin_docs.md`, `herramientas/extraer_pdf.py`: rutas de los libros de `Doc/` a `datos/`; `Doc/README.md` suma la seccion "Material privado".
- `Extras/HANDOFF.261222-2209.md`: copia del HANDOFF de la sesion 2.
- Sesion 2 (trabajo, commit `62f9bd2`): catalogo v2, app modular y fase 1 del plan; ver esa copia.

## Decisiones tecnicas vigentes
- **Datos del usuario:** no van al repo. Quedan en el dispositivo (hoy localStorage, claves `egn.*`, solo en `js/almacen.js`; fase 3: IndexedDB). `data/catalogo.json` es la definicion del metodo y es publica.
- **Fuentes:** el original es la fuente primaria y el cuaderno la secundaria. Las referencias van en castellano con el formato "Original, p. N" (pagina del PDF). Solo parafrasis.
- **Recomendacion (Original, p. 65-66):**
  - Procesos aplicables ordenados de menor a mayor numero.
  - "Igual o mejor" cuenta como exito; "peor" lleva a discontinuar y pasar al siguiente de numero mayor.
  - Control a los pocos minutos, durante el proceso.
  - `puntaje()` y su TODO(human) se eliminan en la fase 2.
- **Nombres:** traduccion fiel al original (14 Preocupacion, 15 Culpar / Reproche, 17 Enojo, 21 Inseguridad / Culpa / Sentirse sin valor, 22 ... Duelo ...). Se aplican en la fase 2, despues del OK del usuario al cotejo.
- **Modo administrador:** PIN (solo evita cambios accidentales) y registro de ajustes con motivo obligatorio, exportable a JSON; `herramientas/aplicar_ajustes.py` lo integra al catalogo.
- **Publicacion:** la psicologa revisa desde el celular, asi que se adelanta GitHub Pages (repo publico, sin los libros).
- **D-9** (duplicar el pago de la deuda) y **D-11** (el dolor como senal de mejora): quedan como en el libro, con aviso, hasta que opine la psicologa.
- Respaldo cifrado en Drive activo (`J:/Mi unidad/Nave-Emo_sesiones`, clave en `NAVEEMO_RAR_CLAVE`): lleva `datos/` (libros, fuera de git) y `.env`. `Doc/` va a git: nada privado ni con derechos de autor.

## Proximo paso
0. En el trabajo: atender los avisos de abajo (libros a `datos/` y clave del RAR) antes de seguir.
1. El usuario revisa `Doc/Cotejo_original.md` y confirma las propuestas (nombres de la escala, nombres de los procesos #18 y #19, paso `acotar` en el #22).
2. Fase 2: catalogo v3 con los nombres nuevos y `cuando`, recomendador por numero ascendente con `siguienteProceso` (Learn by Doing del usuario), control "igual o mejor" durante la sesion y `pruebas.html`.
3. Probar la app en http://localhost:8000 (`uv run --no-project python -m http.server 8000`).

## Avisos para el otro PC
Tareas manuales que un PC deja al otro (se arrastran hasta resolverse; ver /sesion:iniciar).
- Trabajo (EDUARDO-UN2): despues del pull, crear `datos/` y mover ahi desde `Doc/` los dos libros (`Ask_And_It_Is_Given_pdf.pdf` y `CUADERNO_DE_TRABAJO_PIDE_Y_SE_TE_DARA_Es.doc`). `Doc/` ya no los excluye: si quedan ahi, git los muestra como archivos nuevos.
- Trabajo (EDUARDO-UN2): definir la clave del respaldo con `setx NAVEEMO_RAR_CLAVE "<clave>"` (la misma en los dos PCs) y verificar que Google Drive este en `J:\Mi unidad`; si no, `setx NAVEEMO_BACKUP_DIR "<unidad>:/Mi unidad/Nave-Emo_sesiones"`. Al cerrar la sesion, el RAR tiene que incluir `datos`.
- Casa (PAPITOPC): definir `setx NAVEEMO_RAR_CLAVE "<clave>"` con la misma clave. En el proximo /sesion:iniciar, restaurar el RAR del trabajo y verificar que aparezcan los dos libros en `datos/`. (El repo de casa esta en `H:\PIA\Nave-Emo`.)

## Observaciones sobre ultimas pruebas
- `uv run --no-project python herramientas/validar_catalogo.py`: todo en [OK]. Estructura correcta; los 22 rangos coinciden con el cuaderno y con el original; titulos, paginas y escala del original coinciden.
- Navegador: sin probar.
