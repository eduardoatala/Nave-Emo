# Plan: fidelidad al original, modo administrador y documentacion - Nave-Emo

## Contexto
La primera carga (catalogo de 22 procesos y app en modulos) salio del cuaderno en espanol. El usuario va a ser usuario final: una psicologa conductual va a revisar la metodologia, comparando nuestro razonamiento con el de los autores. Por eso la definicion inicial tiene que salir del libro original (`datos/Ask_And_It_Is_Given_pdf.pdf`, 134 paginas, texto extraible con pypdf, con artefactos tipo "t he") y cada decision debe poder rastrearse hasta una pagina.

**Regla de redaccion.** Toda la documentacion y todo texto de la app que remita al PDF va en castellano.
- Citas y referencias se traducen (parafraseadas), con el formato "Original, p. N".
- El termino en ingles solo aparece entre parentesis cuando hace falta para el cotejo, por ejemplo "Culpar (Blame)".
- Los extractos en ingles de `temp/` son de trabajo interno y no se publican.

Decisiones del usuario:
- Modo administrador con registro de ajustes que se exporta en JSON.
- Nombres de la escala traducidos fielmente del original.
- La psicologa revisa desde el celular por URL: hay que adelantar GitHub Pages.

Hallazgos ya verificados en el original:
- **Orden de procesos (Original, p. 65-66).** Cuanto mas cerca de la alineacion esta la persona, mas efectivas son las tecnicas de numero bajo. Quien esta lejos puede no encontrar alivio en los primeros cinco o seis procesos. Conclusion: los aplicables se ofrecen **de menor a mayor numero**. Coincide con la logica del usuario.
- **Criterio de cambio (Original, p. 66, y se repite en cada proceso, p. ej. p. 68).** Si despues de unos minutos con un proceso no te sentis **igual o mejor** que al empezar, dejalo y elegi otro de numero mayor. Sentirse **igual cuenta como exito**: hoy la app trata "sin mejora" como fallo, y hay que corregirlo. El cambio se decide **durante** el proceso ("despues de unos minutos"), no solo al terminar.
- **Escala (Original, p. 57).**
  - 15 = Culpar (Blame). El cuaderno dice "Culpabilidad", que corresponde a Culpa (Guilt).
  - 21 = Inseguridad / Culpa / Indignidad (Insecurity/Guilt/Unworthiness).
  - 11 = Agobio (Overwhelment).
- **Cadena de alivio (Original, p. 59).** Es la secuencia que sigue el proceso #22, Subir por la escala emocional. Cada emocion alivia a la anterior:
  - la ira intensa alivia la depresion, la desesperacion, el temor, la culpa y la impotencia;
  - la venganza alivia la ira intensa;
  - el enojo alivia la venganza;
  - culpar alivia el enojo;
  - el agobio alivia el culpar...
- Cada proceso trae un apartado "Cuando usarlo" y otro con su rango de "Punto Fijo Emocional actual".

## Fase 1 - Cotejo con el original (sin tocar la app)
- `herramientas/extraer_pdf.py` (pypdf via `uv run --no-project --with pypdf`):
  - Normaliza el texto: une las letras partidas como "t he".
  - Por cada proceso extrae: titulo, pagina, rango, los "When you want to...", los pasos y los avisos.
  - Escribe `temp/original.md` y `temp/original.json`.
- **Entregable `Doc/Cotejo_original.md`** (en castellano, aplicando la regla de redaccion):
  - Una tabla por proceso con el rango segun el original, el cuaderno y la app.
  - Los pasos del original resumidos (parafrasis, sin texto literal) frente a los pasos de la app.
  - Las divergencias, con la pagina.
  - La tabla de la escala EN, cuaderno y traduccion propuesta, con su justificacion.
  - Un listado de las decisiones deductivas, para que la psicologa las revise.
- Actualizar `Doc/Evaluacion_metodo.md`: fuente primaria = original y el cuaderno como referencia.
- Completar en `CLAUDE.md` la descripcion y el stack: HTML/CSS/JS con modulos ES, sin build ni frameworks; herramientas en Python via uv.
- **Prueba:** ampliar `herramientas/validar_catalogo.py` con `RANGOS_ORIGINAL` y `ESCALA_ORIGINAL`; tiene que reportar [OK] o [ERROR] por proceso. El usuario revisa el cotejo antes de la Fase 2.

## Fase 2 - Catalogo y recomendacion fieles al original
- **`data/catalogo.json` (pasa a version 3):**
  - `niveles` con `nombre` (traduccion fiel) y `original` (termino en ingles).
  - Por proceso, `cuando` (los "When you want to...", parafraseados en castellano) y `fuente` con el formato "Original, p. N".
  - Los pasos que diverjan, corregidos.
  - El proceso #22, ordenado segun la cadena de alivio de la p. 59.
- **`js/recomendador.js`:**
  - Los candidatos son los procesos cuyo rango incluye el nivel, ordenados por numero ascendente.
  - Se eliminan `puntaje()`, su TODO(human) y la efectividad ponderada como criterio de orden.
  - Historial y tema quedan como chips informativos ("te ayudo antes", "para este tema"), sin reordenar.
  - Nueva `siguienteProceso(actual, nivel, cat)`. Devuelve el siguiente aplicable de numero mayor. Si no queda ninguno en rango, el siguiente mayor fuera de rango, con aviso. Es el candidato a **Learn by Doing** del usuario (de 5 a 10 lineas).
  - `ultimoSinMejora` pasa a llamarse `ultimoPeor`: falla solo si `actual > inicio`, es decir, si te sentis peor.
- **`js/motor.js` y `js/vistas.js`:**
  - Durante la sesion, un boton "Pasaron unos minutos: ¿me siento igual o mejor?".
  - Si la respuesta es "peor", la sesion termina registrada como `discontinuada` y se ofrece `siguienteProceso`.
  - El texto de la regla en el resultado se ajusta a "igual o mejor".
- **Pruebas:**
  - Nueva `pruebas.html` con `js/pruebas.js`: aserciones en el navegador, sin Node. Cubren el orden ascendente, `siguienteProceso` en los bordes (nivel 1, nivel 22, sin mayores) y el criterio igual/peor.
  - El usuario prueba el flujo completo en `http://localhost:8000`.

## Fase 3 - Almacenamiento y respaldo (base del modo admin)
- `js/almacen.js`:
  - Pasa a IndexedDB sin cambiar la interfaz y migra una sola vez desde localStorage (`egn.sesiones`, `egn.catalogo`, `egn.registros`).
  - Agrega `importar(archivo)`, que valida antes de escribir, y el almacen `ajustes`.
- **Pruebas:**
  - En `pruebas.html`: migracion con datos de ejemplo, y exportar e importar ida y vuelta.
  - El usuario prueba a mano que el historial anterior se conserva.

## Fase 4 - Modo administrador con registro de ajustes
- **Acceso.** Entrada "Administrar" protegida con un PIN. El PIN se define la primera vez y se guarda como hash SHA-256 (crypto.subtle). Hay que avisar en la UI que solo evita cambios por accidente.
- **Edicion.** Formularios por nivel (nombre), por proceso (nombre, resumen, cuando, rango, minutos, aviso) y por paso (textos y parametros segun `ESPECIFICACION_TIPOS` de `js/motor.js`). Se reemplaza el editor de JSON crudo de `vCatalogo`.
- **Registro.** Cada cambio guarda un asiento `{id, fecha, autor, ruta: "procesos.caja.pasos.2.prompt", antes, despues, motivo}`. El motivo es obligatorio. Antes de guardar se aplica `validarCatalogo` de `js/catalogo.js`.
- **Salida.** La psicologa exporta `ajustes_AAAAMMDD.json` y ve el efecto en la app al instante.
- **Integracion.** `herramientas/aplicar_ajustes.py` aplica el JSON al `data/catalogo.json` del repo, valida, sube la `version` y agrega las entradas a `Doc/Registro_ajustes.md` (la historia de cambios metodologicos).
- **Pruebas:** en `pruebas.html` (edicion invalida rechazada, asiento correcto); prueba de `aplicar_ajustes.py` con un JSON de ejemplo; prueba manual del usuario.

## Fase 5 - PWA y GitHub Pages
- `manifest.webmanifest`, iconos de 192 y 512 px, `sw.js` (cache sin conexion y version del cache) y la fuente Figtree servida en local.
- **Repo publico** (GitHub Pages gratis lo requiere):
  - Los libros (derechos de autor) estan en `datos/`, que ya esta en `.gitignore`; `Doc/` solo lleva textos propios.
  - El catalogo solo lleva parafrasis.
  - Antes, revisar que no queden datos personales.
- Primer push y activar Pages. Se hace solo con el OK explicito del usuario.
- **Pruebas:** instalar en el celular, abrir en modo avion y verificar que la pagina `pruebas.html` publicada de verde.

## Fase 6 - Documentacion en `Doc/`
- `Metodo_e_implementacion.md`:
  - El metodo segun el original: la escala, el set-point, el orden de los procesos y el criterio "igual o mejor".
  - Como lo traduce la app: tipos de paso, recomendacion, discontinuar y siguiente proceso.
  - Las decisiones deductivas, con su pagina.
- `Manual_de_uso.md`: referencia completa para el usuario y para la administradora (PIN, edicion, motivo, exportar ajustes, respaldo).
- `Guia_rapida.md`: una pagina con el flujo basico y el flujo de administracion.
- Actualizar `Doc/README.md` y `HANDOFF.md`.
- **Prueba:** que el usuario siga la guia rapida en el celular sin otra ayuda.

## Archivos criticos
`data/catalogo.json`, `js/recomendador.js`, `js/motor.js`, `js/vistas.js`, `js/app.js`, `js/almacen.js`, `js/catalogo.js` (se reusa `validarCatalogo`), `herramientas/validar_catalogo.py`, y los nuevos `pruebas.html`, `js/pruebas.js`, `js/admin.js`, `herramientas/aplicar_ajustes.py`, `sw.js` y `manifest.webmanifest`.

## Verificacion general
- Cada fase termina con:
  - `uv run --no-project python herramientas/validar_catalogo.py` todo en [OK].
  - `pruebas.html` en verde servida con `uv run --no-project python -m http.server 8000`.
  - Una prueba manual del usuario.
- No se avanza de fase sin el OK del usuario, como pide el PEDIDO.
- Commit por fase, solo cuando el usuario lo pida.
