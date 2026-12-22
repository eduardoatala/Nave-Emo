# Pedido inicial para Claude Code — App "Escala emocional" (PWA)

Pegá este texto en Claude Code (VS Code), dentro de una carpeta vacía donde también copiaste `index.html`.

---

Quiero convertir el prototipo `index.html` de esta carpeta en una PWA instalable en el celular. Es mi primera app para celular, así que explicame cada paso y no avances al siguiente sin que lo pruebe.

## Contexto
- La app guía al usuario por una escala de 22 emociones y le recomienda procesos (ejercicios) según el rango de la escala en el que está.
- Todo el conocimiento del método está en metadatos (JSON): niveles, procesos, rangos y pasos. El código no tiene lógica específica de ningún proceso; interpreta tipos de paso genéricos (`info`, `texto`, `lista`, `rueda`, `comparar`, `escalon`, `temporizador`, `reevaluar`).
- Hoy todo está en un solo HTML con el catálogo embebido y los datos en localStorage.

## Objetivos
1. **Separar en archivos** sin cambiar el comportamiento:
   - `index.html` (estructura), `css/app.css`, `js/` con módulos ES: `catalogo.js` (carga y valida), `recomendador.js`, `motor.js` (ejecución de pasos), `vistas.js`, `almacen.js`.
   - `data/catalogo.json` separado del código.
2. **Capa de almacenamiento** (`almacen.js`): interfaz única (`guardarSesion`, `listarSesiones`, `leerCatalogo`, `guardarCatalogo`, `exportar`, `importar`) implementada sobre IndexedDB. El resto del código no debe saber dónde se guarda. Migrar automáticamente lo que haya en localStorage (claves `egn.sesiones` y `egn.catalogo`).
3. **Respaldo**: exportar todo (sesiones + catálogo) a un archivo `.json` descargable e importarlo desde un archivo.
4. **PWA**: `manifest.webmanifest`, íconos (192 y 512 px, generalos simples), service worker que funcione sin conexión (cache del shell y de `catalogo.json`).
5. **Validación del catálogo** al cargarlo: rangos 1–22, `min <= max`, `reevaluar` como último paso, tipos de paso conocidos. Mostrar errores claros.
6. **Publicación**: dejar todo listo para GitHub Pages y explicarme cómo subirlo e instalarlo en Android/iPhone.

## Restricciones
- Sin frameworks ni dependencias de build: HTML, CSS y JS plano con módulos ES.
- Mantener los textos en español y el diseño actual.
- Mantener el aviso de bienestar del nivel 22.

## Más adelante (no ahora)
- Empaquetar con Capacitor como APK de Android y pasar el almacenamiento a SQLite, cambiando solo `almacen.js`.
