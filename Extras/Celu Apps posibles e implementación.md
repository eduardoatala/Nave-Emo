**Opciones para una app de celular**

| Técnica | A favor | En contra | En este proyecto |
|---|---|---|---|
| PWA (web instalable) | Un solo código; se publica gratis (GitHub Pages); se actualiza sin pasar por la tienda; la IA genera muy bien HTML/JS | Acceso limitado al teléfono (notificaciones en iPhone, almacenamiento que el sistema puede borrar) | Lo que hacemos ahora |
| Capacitor (la misma web dentro de un APK) | Reusa todo; se publica en Play Store; da acceso a funciones nativas | Agrega un paso de compilación con Android Studio | Fase posterior |
| Multiplataforma (Flutter, React Native) | Rendimiento y apariencia casi nativos | Otro lenguaje y otras herramientas; más piezas que la IA puede equivocar | Excesivo para esta app |
| Nativo (Kotlin / Swift) | Control total | Dos códigos distintos (Android e iPhone) y mucho más costo | No se justifica |

Con IA, lo que más pesa es: menos dependencias y sin compilación hace que el código sea más fácil de revisar y de corregir; y tener el conocimiento del método en datos (`catalogo.json`) y no en código deja que la psicóloga lo ajuste sin programar.

**Para probar:** el set está en [Doc/Pruebas_manuales.md](Doc/Pruebas_manuales.md). Son 17 casos con lo que hay que hacer y lo que debería verse:
- **A:** el paso `acotar` del #22.
- **B:** el control "igual o mejor".
- **C:** el siguiente proceso de número mayor, incluidos los casos límite.
- **D:** "igual" cuenta como éxito.

Para correrlo:
1. Levantá el servidor: `uv run --no-project python -m http.server 8000`.
2. Abrí http://localhost:8000/pruebas.html y fijate que diga [OK].
3. Recorré los casos en http://localhost:8000.

