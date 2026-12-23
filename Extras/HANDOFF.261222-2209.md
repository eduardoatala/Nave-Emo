# HANDOFF - Resumen Tecnico de Sesion
**Fecha:** 2026-12-22 (EDUARDO-UN2, trabajo)
**Rama:** claude_dev
**Sesion:** 2 - catalogo, app modular y fase 1 del plan (cotejo con el original)

## Objetivo
Evaluar y cargar los 22 procesos segun la guia de carga, separar la app en modulos y, por el pedido del usuario, alinear la definicion con el libro original para la revision de una psicologa conductual.

## Estado actual
- **Hecho:**
  - `data/catalogo.json` (version 2) con los 22 procesos y los rangos verificados contra el cuaderno y el original. Cada proceso tiene `fuente` "Original, p. N; Cuaderno, p. M" y `original` (titulo exacto); cada nivel tiene `original` (nombre en ingles).
  - App en modulos ES (`js/`, `css/`, `index.html`), con 5 tipos de paso nuevos. El prototipo esta en `Extras/prototipo_index.html`.
  - Fase 1 del plan: `Doc/Cotejo_original.md`, `herramientas/validar_catalogo.py` todo en [OK] y `herramientas/extraer_pdf.py`.
- **Sin probar:** la app no se abrio en el navegador y el JS no se ejecuto (no hay Node).
- **Falta:** fases 2 a 6 del plan (`Doc/Plan_fidelidad_admin_docs.md`).

## Archivos modificados en esta sesion
- `data/catalogo.json`, `js/*.js`, `css/app.css`, `index.html`: carga del catalogo y refactor modular.
- `Doc/Cotejo_original.md` (nuevo): cotejo con el original y decisiones deductivas D-0 a D-16.
- `Doc/Plan_fidelidad_admin_docs.md` (nuevo): copia del plan aprobado.
- `Doc/Evaluacion_metodo.md`: primera evaluacion; ahora indica que la fuente primaria es el original.
- `Doc/README.md`, `CLAUDE.md`: descripcion, stack y herramientas.
- `herramientas/validar_catalogo.py` y `herramientas/extraer_pdf.py`: movidos desde `temp/` para que viajen por git.
- `.gitignore`: excluye el PDF del libro y el .doc del cuaderno (derechos de autor).
- `Extras/PEDIDO_claude_code.md` y `Extras/Puntaje de un proces candidato.md`: los movio y los creo el usuario.

## Decisiones tecnicas vigentes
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
- Respaldo cifrado en Drive desactivado (variable prevista: `NAVEEMO_RAR_CLAVE`).

## Proximo paso
1. El usuario revisa `Doc/Cotejo_original.md` y confirma las propuestas (nombres de la escala, nombres de los procesos #18 y #19, paso `acotar` en el #22).
2. Fase 2: catalogo v3 con los nombres nuevos y `cuando`, recomendador por numero ascendente con `siguienteProceso` (Learn by Doing del usuario), control "igual o mejor" durante la sesion y `pruebas.html`.
3. Probar la app en http://localhost:8000 (`uv run --no-project python -m http.server 8000`).

## Avisos para el otro PC
Tareas manuales que un PC deja al otro (se arrastran hasta resolverse; ver /sesion:iniciar).
- Casa (PAPITOPC): clonar el repo en `E:\PIA\Nave-Emo` (`git clone https://github.com/eduardoatala/Nave-Emo.git` desde `E:\PIA`) y hacer `git checkout claude_dev`.
- Casa (PAPITOPC): copiar a mano a `E:\PIA\Nave-Emo\Doc\` los dos libros que no viajan por git: `Ask_And_It_Is_Given_pdf.pdf` y `CUADERNO_DE_TRABAJO_PIDE_Y_SE_TE_DARA_Es.doc`.

## Observaciones sobre ultimas pruebas
- `uv run --no-project python herramientas/validar_catalogo.py`: todo en [OK]. Estructura correcta; los 22 rangos coinciden con el cuaderno y con el original; titulos, paginas y escala del original coinciden.
- Navegador: sin probar.
