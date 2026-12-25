# Documentacion de Nave-Emo

Documentacion tecnica del proyecto. Se actualiza con cada cambio que afecte lo descripto aqui.

## Archivos
- `Plan_fidelidad_admin_docs.md`: plan aprobado en 6 fases (cotejo con el original, recomendacion fiel, IndexedDB, modo administrador, PWA y GitHub Pages, documentacion de uso).
- `Cotejo_original.md`: cotejo de la app con el libro original (fuente primaria). Incluye los criterios generales del metodo, la escala, los 22 procesos con su pagina y las decisiones deductivas que necesitan revision profesional.
- `Pruebas_manuales.md`: casos para probar en la app la logica que el libro deja abierta (paso `acotar`, control "igual o mejor", siguiente proceso), con el resultado esperado y las decisiones pendientes que surgieron. Incluye los casos de la version de revision (comentarios, catalogo legible, PWA y sin conexion).
- `Guia_revision.md`: guia para la psicologa que revisa el metodo con la version de revision (instalar en el celular, que mirar, como comentar y enviar, que falta).
- `Evaluacion_metodo.md`: primera evaluacion, de fidelidad al cuaderno (rangos de los 22 procesos, pasos, nombres) y de la logica de recomendacion. Base de `data/catalogo.json`.
- `Navegador Emocional - Guia de carga y evaluacion.docx`: pedido original de evaluacion.

`Doc/` va a git (y el repo sera publico): solo lleva textos propios, nada privado ni con derechos de autor.

## Material privado (`datos/`, fuera de git)
La carpeta `datos/` esta en `.gitignore` y viaja entre PCs dentro del respaldo cifrado de sesion (RAR en Google Drive, `/sesion:cerrar` lo empaqueta y `/sesion:iniciar` lo restaura).
- `datos/Ask_And_It_Is_Given_pdf.pdf`: libro original en ingles (fuente primaria).
- `datos/CUADERNO_DE_TRABAJO_PIDE_Y_SE_TE_DARA_Es.doc`: cuaderno de trabajo en español (fuente secundaria).

## Herramientas (`herramientas/`)
- `validar_catalogo.py`: valida `data/catalogo.json` (version 3) con las reglas del validador JS y lo coteja con el original (rangos, titulos, paginas, escala). Tambien exige `cuando` en cada proceso y controla los nombres confirmados (D-14 y D-15). `uv run --no-project python herramientas/validar_catalogo.py`
- `extraer_pdf.py`: extrae el texto del original a `temp/original.md` y `temp/original.json` (uso interno, no se publica). `uv run --no-project --with pymupdf python herramientas/extraer_pdf.py datos/Ask_And_It_Is_Given_pdf.pdf`
- `generar_iconos.py`: genera los iconos de la PWA en `icons/` (escalera con los colores de la escala). `uv run --no-project --with pillow python herramientas/generar_iconos.py`

## Estructura de la app
- `index.html` + `css/app.css`: estructura y estilos. `index.html` lleva la banda "Version de revision", la pestaña "Revision", el boton flotante "Comentar" y el dialogo de comentarios (fuera de `#app`, para que una sesion en curso no se pierda al comentar).
- `manifest.webmanifest`, `icons/` y `sw.js`: PWA instalable ("Navegador Emocional", nombre corto "Nave-Emo"). El service worker precarga la app y usa "primero la red": con conexion sirve lo publicado y guarda copia; sin conexion, la copia. Para forzar una precarga nueva se sube `VERSION` en `sw.js`.
- `fonts/`: Figtree variable (subconjunto latin, woff2) servida en local, con su licencia `OFL.txt`.
- `data/catalogo.json` (version 3): niveles, etiquetas de tema y procesos con sus pasos. Cada proceso tiene `cuando` (parafrasis de "When you want to..." del original) y `fuente`. El codigo no tiene logica de ningun proceso.
- `js/app.js`: estado, navegacion y eventos. Guarda cada sesion con `estado` (`completa` o `discontinuada`), `controles` (respuestas al control "igual o mejor"), `inicioElegido` (si el paso `acotar` cambio el nivel de inicio) y `fueraDeRango` (si el inicio no esta en el rango del proceso y la persona eligio seguir igual).
- `js/motor.js`: tipos de paso genericos y `ESPECIFICACION_TIPOS` (campos obligatorios de cada tipo; la usa el validador). `DESCRIPCION_TIPOS`, `GLOSARIO_TIPOS` y `describirPaso` describen cada paso en castellano para la vista Catalogo: un tipo nuevo se agrega en los tres. El tipo `acotar` (proceso #22, Original, p. 127) identifica la emocion comparando de a dos: primero los `polos`, despues el polo elegido contra la `secuencia` (espejada si el polo es el primero) y al final el tramo acotado.
- `js/cronometro.js`: apoyo del paso `temporizador`: aviso sonoro suave generado con Web Audio (sin archivo de audio), pantalla encendida mientras corre (Wake Lock) y `restante`, que calcula los segundos con el reloj porque el celular frena los temporizadores en segundo plano.
- `js/navegacion.js`: flecha atras del celular. `accionAtras` (pura) decide que hace segun la pantalla; `iniciarAtras` agrega entradas de reserva al historial del navegador con cada toque. Una pagina no puede cerrarse sola: la confirmacion de salida es "toca atras otra vez".
- `js/catalogo.js`: carga y validacion del catalogo.
- `js/recomendador.js`: funciones puras. Procesos aplicables de menor a mayor numero (Original, p. 65-66); historial y tema solo agregan chips. `fuePeor` (fin mayor que inicio, o discontinuada), `ultimoPeor`, `siguienteProceso` (siguiente de numero mayor, con aviso si queda fuera de rango) y `efectividad` (promedio de escalones solo de las sesiones completas, con las discontinuadas contadas aparte). `claveTema` compara temas sin mayusculas, acentos ni espacios de mas; `historialDelTema` y `temasParecidos` (comparten una etiqueta del catalogo) alimentan los avisos bajo el campo Tema. Los parecidos solo se sugieren.
- `js/vistas.js`: HTML de cada pantalla. La vista Catalogo es de solo lectura en la version de revision: "Como esta armado", la escala, una ficha por proceso (rango, cuando usarlo, fuente y pasos descriptos) y el glosario de tipos de paso. Si el dispositivo tiene un catalogo editado de antes, ofrece volver al publicado. La edicion vuelve en la fase 4.
- `js/revision.js`: funciones puras de los comentarios de revision: `contextoDe` (pantalla, proceso, paso y nivel en que se escribe), `dondeTexto`, `nuevoComentario` (valida tipo y texto) y `textoParaEnviar`. El envio usa el menu de compartir del celular o, si no hay, el portapapeles; los enviados quedan marcados.
- `js/almacen.js`: unica capa de datos (hoy localStorage, claves `egn.sesiones`, `egn.catalogo`, `egn.registros`, `egn.comentarios`).

## Probar en la PC
Los modulos ES y el `fetch` del catalogo no funcionan abriendo el archivo con doble clic. Desde la raiz del proyecto:
`uv run --no-project python -m http.server 8000` y abrir http://localhost:8000

Atajo en VS Code: F5 levanta el servidor y abre Edge con el depurador conectado. Al cortar la depuracion (Shift+F5) se detiene el servidor. Hay dos configuraciones: la app y `pruebas.html`. Usa `.vscode/tasks.json` y `.vscode/launch.json`, que llaman a `herramientas/servidor_local.py`:
- `iniciar` levanta el servidor en segundo plano, espera a que responda y termina. Si ya hay un servidor de la app en el puerto 8000, lo reutiliza. El servidor (modo `servir`) es `http.server` con `Cache-Control: no-cache`, para que el navegador no mezcle modulos JS nuevos con otros viejos de su cache, y con una cola de conexiones mas larga que la de fabrica (con 5, a veces rechazaba modulos y la app quedaba en "Cargando...").
- `detener` cierra solo el servidor que levanto `iniciar`.
- Tambien se puede usar desde la terminal: `uv run --no-project python herramientas/servidor_local.py iniciar` (o `detener`).

Los archivos de `.vscode/` son propios de cada PC: no van a git, viajan en el RAR como referencia y `/sesion:iniciar` avisa si difieren. El Edge de depuracion tiene su propio perfil, asi que su historial es distinto del navegador de uso diario.

Pruebas (sin Node, en el navegador): con el mismo servidor, abrir http://localhost:8000/pruebas.html. Cubren el orden ascendente, `siguienteProceso` en los bordes, el criterio igual/peor, el paso `acotar`, el catalogo legible, los comentarios de revision y las vistas nuevas, los temas, la flecha atras y el cronometro, contra el catalogo real (`js/pruebas.js`).

El service worker tambien se registra en `localhost`. Usa "primero la red" y revalida cada archivo con el servidor, asi que los cambios se ven al recargar. Si algo parece viejo (por ejemplo, un navegador que guardo archivos antes de existir el service worker), recargar con Ctrl+Shift+R. Un servidor levantado a mano con `python -m http.server` no manda `no-cache`: conviene usar `servidor_local.py`.
