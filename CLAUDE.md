# Nave-Emo - Reglas del proyecto

App para celular (Android primero, como PWA) que acompaña los 22 procesos de *Ask and It Is Given* (Esther y Jerry Hicks): elegir el nivel de la Escala de Guia Emocional, recibir los procesos aplicables y registrar sesiones. La metodologia la revisa una psicologa conductual. Trabajo en dos PCs (trabajo y casa): Git es el mecanismo de sincronizacion.

## Estado de la sesion
@HANDOFF.md

## Protocolo de sesion (dos PCs)
Lo ejecuta el plugin `sesion` (marketplace `pia`, repo `C:\PIA\claude-plugins`). Configuracion del proyecto en `.claude/sesion.json`.
- "iniciar sesion": `/sesion:iniciar`. "cerrar sesion": `/sesion:cerrar`. "limpiar contexto": `/sesion:limpiar-contexto`.
- Trabajar solo en la rama de `.claude/sesion.json` (`rama`); no commitear en `rama_protegida`.

## Uso eficiente del plan
- Advertirme siempre, en una linea, cuando algo desperdicie tokens o haya una forma mas barata de hacerlo: contexto alto (sugerir "limpiar contexto"), cambio de tarea, lecturas de archivos grandes evitables, un modelo mas caro que lo que la tarea requiere, o subagentes innecesarios.
- Leer solo las partes de archivos que hagan falta y no repetir lecturas ya hechas en la sesion.

## Terminal
- No usar one-liners complejos: crear un script en `temp/` y ejecutarlo.
- Sin emojis ni caracteres especiales en los prints de terminal; usar `[OK]` o `[ERROR]`.

## Reglas de desarrollo
- Ante una inconsistencia o duda de implementacion, preguntar siempre, incluso si ya estamos ejecutando.
- Sin parches, soluciones provisorias ni ejemplos, salvo pedido expreso.
- Docstrings y comentarios obligatorios. No borrar los existentes.
- Actualizar todos los archivos de `Doc/` afectados por un cambio.
- Manejo de errores con mensajes claros al usuario.

## Stack y arquitectura
- **App:** HTML, CSS y JavaScript plano con modulos ES. Sin frameworks, sin build y sin dependencias npm. Se publica como PWA en GitHub Pages. Mas adelante, APK con Capacitor.
- **Estructura:** `index.html`, `css/`, `js/` (un modulo por responsabilidad: catalogo, motor, recomendador, vistas, almacen, app), `data/catalogo.json` (el conocimiento del metodo vive en datos, no en codigo).
- **Herramientas:** scripts en Python ejecutados con `uv run --no-project` (sin entorno del proyecto). No hay Node instalado: las pruebas de JS corren en el navegador (`pruebas.html`).
- **Prueba local:** `uv run --no-project python -m http.server 8000` y abrir http://localhost:8000 (los modulos ES y `fetch` no funcionan con `file://`).
- **Fuentes del metodo:** el libro original (`datos/Ask_And_It_Is_Given_pdf.pdf`) es la fuente primaria y el cuaderno en español la secundaria. Toda referencia se escribe en castellano con el formato "Original, p. N" (pagina del PDF). Solo parafrasis: nada de texto literal del libro, por derechos de autor. Los libros estan en `datos/` (fuera de git; viaja en el respaldo cifrado de sesion). `Doc/` va a git: nada privado ni con derechos de autor.
