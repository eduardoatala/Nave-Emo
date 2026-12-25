# Pruebas manuales de la logica del metodo

Casos para probar en la app la logica que el libro deja abierta o que se decidio por deduccion. Cada caso indica que hacer y que deberia verse. Si algo no coincide, anotar el numero de caso y lo que se vio.

**Preparacion:** desde la raiz del proyecto, `uv run --no-project python -m http.server 8000`.
- Pruebas automaticas: http://localhost:8000/pruebas.html (tiene que decir `[OK] N pruebas pasaron`).
- App: http://localhost:8000 (en el celular, con la PC en la misma red: `http://<IP de la PC>:8000`).
- Para empezar de cero: en el navegador, borrar los datos del sitio (o usar una ventana privada).

## Fase 2 - Catalogo v3 y recomendacion (2026-12-23)

### A. Paso `acotar` del proceso #22 (Original, p. 127)
| # | Que hacer | Que deberia verse |
|---|---|---|
| A1 | Tema "trabajo", nivel 20. Empezar "Ascender por la Escala Emocional". En el paso 2 elegir "Me siento impotente". | Compara 10 (Frustracion) contra 22. |
| A2 | Seguir: elegir 22, despues elegir 14 (Preocupacion). | Muestra los niveles 12 a 16 para marcar el exacto. |
| A3 | Marcar 15. | "Lo que sentis ahora: 15 · Culpar / Reproche". Arriba dice "empezaste en 15". |
| A4 | Tocar "Volver a empezar". | Vuelve a la primera pregunta y arriba dice otra vez "empezaste en 20". |
| A5 | Elegir siempre la emocion mas pesada (impotente, 22, 22, 22, 22). | Muestra solo 21 y 22. |
| A6 | Elegir "Me siento con poder". | Compara 1 contra 13. |
| A7 | Elegir "Me siento con poder", despues 1, 1, 1 y en la ultima comparacion 3; en la lista, 3. | "Lo que sentis ahora: 3" y un aviso: el proceso es para los niveles 17 a 22, con los botones "Seguir igual" y "Ver procesos para el 3" (P1). |
| A8 | En A7, tocar "Seguir igual" y terminar la sesion. | Pasa al paso siguiente. En Historial, la sesion figura con la etiqueta "fuera de rango". |
| A9 | En A7, tocar "Ver procesos para el 3". | Vuelve a la pantalla principal con el nivel 3 marcado y sus procesos. La sesion no se guarda. |

### B. Control "igual o mejor" (Original, p. 66)
| # | Que hacer | Que deberia verse |
|---|---|---|
| B1 | En cualquier proceso, tocar "Igual o mejor". | "Anotado. Igual o mejor ya es avance". El proceso sigue. |
| B2 | Tocar "Peor". | Pantalla para marcar como te sentis, con "Seguir con este proceso". |
| B3 | Tocar "Seguir con este proceso". | Vuelve al mismo paso, sin perder lo escrito. |
| B4 | Tocar "Peor" y marcar un nivel. | Resultado "Lo dejaste a tiempo" y un bloque "Siguiente proceso sugerido". En Historial, la sesion figura como "discontinuada". |

### C. Siguiente proceso de numero mayor
| # | Que hacer | Que deberia verse |
|---|---|---|
| C1 | Nivel 1, empezar "El libro de los aspectos positivos" (#8), "Peor", marcar 1. | Siguiente: "Escribir el guion" (#9), con aviso de que esta pensado para los niveles 2 a 6. |
| C2 | Nivel 17, empezar "La rueda de la concentracion" (#17), "Peor", marcar 20. | Siguiente: #19 (salta el #18, que llega hasta 17). Sin aviso. |
| C3 | Nivel 22, empezar el #22, "Peor", marcar 22. | "No quedan procesos de numero mayor que este." |

### D. "Igual" cuenta como exito
| # | Que hacer | Que deberia verse |
|---|---|---|
| D1 | Nivel 12, terminar un proceso y reevaluar en 12. | "Te quedaste en el mismo nivel" y "Sentirte igual tambien cuenta". Ofrece procesos para seguir desde 12. |
| D2 | Tema "plata", nivel 12, terminar "La rueda" (#17) y reevaluar en 14 (peor, sin usar el control). | "Bajaste un poco", el texto que deja la eleccion a la persona y sugiere consultar al terapeuta, y el bloque "Siguiente proceso sugerido". |
| D3 | Volver al inicio, mismo tema "plata", nivel 12. | Los procesos siguen de menor a mayor numero. La rueda dice "la ultima vez te sentiste peor"; el #18 y siguientes dicen "numero mayor". |
| D4 | Igual que D3 pero con tema "trabajo". | Sin esas etiquetas: solo cuenta el mismo tema. |

### E. Discontinuadas aparte del promedio (P2)
| # | Que hacer | Que deberia verse |
|---|---|---|
| E1 | Con un mismo proceso: una sesion completa de 10 a 8 y otra discontinuada ("Peor", marcar 12). | En Historial, "Que te funciona": "+2.0 escalones (1 sesion completa) · 1 discontinuada". En su tarjeta: "te sube 2.0 en promedio (1)" y "1 discontinuada". |
| E2 | Con un proceso sin usar, solo una sesion discontinuada. | En Historial: "sin sesiones completas · 1 discontinuada", sin barra. En su tarjeta: solo "1 discontinuada". |

## Version de revision (2026-12-24)
Probar en la PC (F5) y despues en el celular con la URL publicada. `pruebas.html` cubre la parte automatica (catalogo legible, contexto y texto de los comentarios, vistas nuevas).

### R. Comentarios
| # | Que hacer | Que deberia verse |
|---|---|---|
| R1 | En "Ahora", elegir el nivel 12 y tocar "Comentar". | Dialogo con "Se guarda con: Ahora · nivel 12", los tres tipos (Duda marcada) y el campo de texto con el cursor. |
| R2 | Tocar "Guardar" sin escribir nada. | Mensaje en rojo "Escribi el comentario antes de guardarlo." El dialogo no se cierra. |
| R3 | Escribir algo, elegir "Ajuste de forma" y guardar. | Se cierra el dialogo y aparece "Comentario guardado." abajo. |
| R4 | Empezar un proceso, escribir en un paso, ir al paso 2 y comentar. | "Se guarda con: Sesion en curso · #N nombre · paso 2 de M (tipo) · nivel X". Al cerrar, lo escrito en la sesion sigue ahi. |
| R5 | Durante la sesion, "Peor" y comentar en la pantalla de discontinuar. | El contexto termina en "(discontinuar)". |
| R6 | En "Catalogo", abrir un proceso y tocar "Comentar este proceso". | "Se guarda con: Catalogo · #N nombre", sin nivel. |
| R7 | Ir a "Revision". | Los comentarios, del mas nuevo al mas viejo, con tipo, fecha y donde. El boton dice "Enviar comentarios (N nuevos)". |
| R8 | En el celular, tocar "Enviar comentarios". | Se abre el menu de compartir (WhatsApp, mail...). Al volver: "Enviados.", los comentarios quedan atenuados con "enviado" y el boton queda deshabilitado. En la PC, sin menu de compartir: "Copiados: pegalos en WhatsApp o en un mail." |
| R9 | Abrir el menu de compartir y cancelarlo. | "No se envio nada." Los comentarios siguen como nuevos. |
| R10 | "Reenviar todos" y borrar un comentario. | Reenviar comparte todos, tambien los enviados. Borrar pide confirmacion y lo quita. |

### S. Catalogo legible, PWA y sin conexion
| # | Que hacer | Que deberia verse |
|---|---|---|
| S1 | Ir a "Catalogo". | "Como esta armado" abierto, "La escala" con los 22 niveles y el nombre original, los 22 procesos cerrados y "Tipos de paso". Sin JSON ni botones de guardar. |
| S2 | Abrir un proceso con registro (#5 "El juego de la prosperidad"). | Pasos en castellano; el registro dice "Presupuesto de 1.000 por dia de practica". Ningun texto con `{dia}`. |
| S3 | En el celular (Chrome), abrir la URL publicada y "Agregar a la pantalla principal" o "Instalar app". | Icono de la escalera de colores con el nombre "Nave-Emo"; abre sin la barra del navegador. |
| S4 | Usar la app una vez, poner el celular en modo avion y abrirla. | Abre y funciona igual, con la fuente Figtree. `pruebas.html` tambien abre y da [OK]. |
| S5 | Volver a tener conexion despues de publicar un cambio y abrir la app dos veces. | La segunda vez ya muestra el cambio (el service worker trae primero lo publicado). |

### T. Ajustes de la prueba en el celular (2026-12-25)
Los casos T1 a T5 hay que probarlos en el celular, con la app instalada.
| # | Que hacer | Que deberia verse |
|---|---|---|
| T1 | En el paso 3 de un proceso, flecha atras. Repetir hasta el paso 1 y una vez mas. | Vuelve de a un paso, sin perder lo escrito. En el paso 1 pide confirmar la salida. |
| T2 | En "Historial", flecha atras; en "Ahora", flecha atras dos veces. | Vuelve a "Ahora"; despues avisa "Toca atras otra vez para salir de la app." y la segunda vez sale. Tocar la pantalla quita el aviso. Recien abierta y sin tocar nada, atras sale directo. |
| T3 | Durante una sesion, deslizar el dedo hacia abajo desde arriba de la pantalla. | No se recarga. |
| T4 | En un paso con cronometro: "+1 min", "Iniciar" y esperar el final sin tocar (volumen multimedia alto). | Suma un minuto; la pantalla no se apaga; al llegar a "Listo" suenan dos tonos suaves. |
| T5 | Con el cronometro en "Listo", tocar "+1 min". | Sigue contando un minuto mas y vuelve a sonar. |
| T6 | Con sesiones en "trabajo", escribir "Trabajo" y despues "empleo". | "Este tema ya tiene N sesiones"; con "empleo", ofrece el boton "trabajo". |
| T7 | Tema "empleo", nivel 7. | Los procesos van por numero, con "#N" delante, y arriba "Relacionados con tu tema: #..." |
| T8 | Hacer un proceso completo. | Arriba, "Sesion en curso · se registra al marcar la emocion final". Al terminar, "Sesion registrada en el historial." |

## Decisiones pendientes detectadas al probar
- **P1. Nivel acotado fuera del rango del proceso.** El #22 es para los niveles 17 a 22, pero el paso `acotar` puede terminar en un nivel alto (por ejemplo, 3). La sesion seguia sin aviso.
  - **Resuelta (usuario, 2026-12-23): avisar y dejar elegir.** Se muestra un aviso con dos botones: "Seguir igual" (pasa al paso siguiente) y "Ver procesos para el N" (vuelve a la pantalla principal con ese nivel y descarta la sesion). Si sigue, la sesion se guarda con `fueraDeRango: true` y el historial la marca "fuera de rango". Casos A7 a A9.
- **P2. Sesiones discontinuadas en "Que te funciona".** Entraban en el promedio de escalones del historial, con el nivel que se marco al discontinuar.
  - **Resuelta (usuario, 2026-12-23): separarlas.** El promedio usa solo las sesiones completas y las discontinuadas se muestran como contador aparte ("N discontinuadas"), en el historial y en la tarjeta del proceso. Para revisar con la psicologa: como leer un resultado adverso. Casos E1 y E2.
- **P3. Control en el primer paso.** El boton "Pasaron unos minutos" ya aparece en el primer paso, cuando todavia no paso nada.
  - **Resuelta (usuario, 2026-12-23):** queda como esta, visible desde el primer paso. El texto del boton ya dice que es para cuando pasaron unos minutos; el usuario es responsable de su proceso y la app no le pone un temporizador ni lo oculta.
