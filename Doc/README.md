# Documentacion de Nave-Emo

Documentacion tecnica del proyecto. Se actualiza con cada cambio que afecte lo descripto aqui.

## Archivos
- `Plan_fidelidad_admin_docs.md`: plan aprobado en 6 fases (cotejo con el original, recomendacion fiel, IndexedDB, modo administrador, PWA y GitHub Pages, documentacion de uso).
- `Cotejo_original.md`: cotejo de la app con el libro original (fuente primaria). Incluye los criterios generales del metodo, la escala, los 22 procesos con su pagina y las decisiones deductivas que necesitan revision profesional.
- `Evaluacion_metodo.md`: primera evaluacion, de fidelidad al cuaderno (rangos de los 22 procesos, pasos, nombres) y de la logica de recomendacion. Base de `data/catalogo.json`.
- `Navegador Emocional - Guia de carga y evaluacion.docx`: pedido original de evaluacion.
- `Ask_And_It_Is_Given_pdf.pdf`: libro original en ingles (fuente primaria). **No esta en git** (derechos de autor): se copia a mano entre PCs.
- `CUADERNO_DE_TRABAJO_PIDE_Y_SE_TE_DARA_Es.doc`: cuaderno de trabajo en español (fuente secundaria). **No esta en git**, igual que el libro.

## Herramientas (`herramientas/`)
- `validar_catalogo.py`: valida `data/catalogo.json` con las reglas del validador JS y lo coteja con el original (rangos, titulos, paginas, escala). `uv run --no-project python herramientas/validar_catalogo.py`
- `extraer_pdf.py`: extrae el texto del original a `temp/original.md` y `temp/original.json` (uso interno, no se publica). `uv run --no-project --with pymupdf python herramientas/extraer_pdf.py Doc/Ask_And_It_Is_Given_pdf.pdf`

## Estructura de la app
- `index.html` + `css/app.css`: estructura y estilos.
- `data/catalogo.json`: niveles, etiquetas de tema y procesos con sus pasos. El codigo no tiene logica de ningun proceso.
- `js/app.js`: estado, navegacion y eventos.
- `js/motor.js`: tipos de paso genericos y `ESPECIFICACION_TIPOS` (campos obligatorios de cada tipo; la usa el validador).
- `js/catalogo.js`: carga y validacion del catalogo.
- `js/recomendador.js`: ranking de procesos (funciones puras).
- `js/vistas.js`: HTML de cada pantalla.
- `js/almacen.js`: unica capa de datos (hoy localStorage, claves `egn.sesiones`, `egn.catalogo`, `egn.registros`).

## Probar en la PC
Los modulos ES y el `fetch` del catalogo no funcionan abriendo el archivo con doble clic. Desde la raiz del proyecto:
`uv run --no-project python -m http.server 8000` y abrir http://localhost:8000
