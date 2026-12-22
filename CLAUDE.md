# Nave-Emo - Reglas del proyecto

Descripcion pendiente de definir. Trabajo en dos PCs (trabajo y casa): Git es el mecanismo de sincronizacion.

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
A definir. Completar esta seccion (lenguaje, gestor de dependencias, frameworks permitidos o prohibidos, estructura de carpetas) antes de escribir codigo.
