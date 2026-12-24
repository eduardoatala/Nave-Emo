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
| B4 | Tocar "Peor" y marcar un nivel. | Resultado "Lo dejaste a tiempo" y un bloque "Siguiente proceso". En Historial, la sesion figura como "discontinuada". |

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
| D2 | Tema "plata", nivel 12, terminar "La rueda" (#17) y reevaluar en 14 (peor, sin usar el control). | "Bajaste un poco" y el bloque "Siguiente proceso". |
| D3 | Volver al inicio, mismo tema "plata", nivel 12. | Los procesos siguen de menor a mayor numero. La rueda dice "la ultima vez te sentiste peor"; el #18 y siguientes dicen "numero mayor". |
| D4 | Igual que D3 pero con tema "trabajo". | Sin esas etiquetas: solo cuenta el mismo tema. |

### E. Discontinuadas aparte del promedio (P2)
| # | Que hacer | Que deberia verse |
|---|---|---|
| E1 | Con un mismo proceso: una sesion completa de 10 a 8 y otra discontinuada ("Peor", marcar 12). | En Historial, "Que te funciona": "+2.0 escalones (1 sesion completa) · 1 discontinuada". En su tarjeta: "te sube 2.0 en promedio (1)" y "1 discontinuada". |
| E2 | Con un proceso sin usar, solo una sesion discontinuada. | En Historial: "sin sesiones completas · 1 discontinuada", sin barra. En su tarjeta: solo "1 discontinuada". |

## Decisiones pendientes detectadas al probar
- **P1. Nivel acotado fuera del rango del proceso.** El #22 es para los niveles 17 a 22, pero el paso `acotar` puede terminar en un nivel alto (por ejemplo, 3). La sesion seguia sin aviso.
  - **Resuelta (usuario, 2026-12-23): avisar y dejar elegir.** Se muestra un aviso con dos botones: "Seguir igual" (pasa al paso siguiente) y "Ver procesos para el N" (vuelve a la pantalla principal con ese nivel y descarta la sesion). Si sigue, la sesion se guarda con `fueraDeRango: true` y el historial la marca "fuera de rango". Casos A7 a A9.
- **P2. Sesiones discontinuadas en "Que te funciona".** Entraban en el promedio de escalones del historial, con el nivel que se marco al discontinuar.
  - **Resuelta (usuario, 2026-12-23): separarlas.** El promedio usa solo las sesiones completas y las discontinuadas se muestran como contador aparte ("N discontinuadas"), en el historial y en la tarjeta del proceso. Para revisar con la psicologa: como leer un resultado adverso. Casos E1 y E2.
- **P3. Control en el primer paso.** El boton "Pasaron unos minutos" ya aparece en el primer paso, cuando todavia no paso nada.
  - **Resuelta (usuario, 2026-12-23):** queda como esta, visible desde el primer paso. El texto del boton ya dice que es para cuando pasaron unos minutos; el usuario es responsable de su proceso y la app no le pone un temporizador ni lo oculta.
