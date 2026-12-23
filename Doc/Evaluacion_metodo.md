# Navegador Emocional - Evaluacion de fidelidad y logica de recomendacion

Fecha: 2026-12-22. Fuente: `datos/CUADERNO_DE_TRABAJO_PIDE_Y_SE_TE_DARA_Es.doc` (traduccion espanola de *Pide y se te dara*, Esther y Jerry Hicks). Responde a lo pedido en `Doc/Navegador Emocional - Guia de carga y evaluacion.docx`.

> **Actualizacion (2026-12-22, fase 1 del plan de fidelidad):** la fuente primaria pasa a ser el libro original en ingles (`datos/Ask_And_It_Is_Given_pdf.pdf`). El cuaderno queda como fuente secundaria para los nombres en castellano. El cotejo completo, con paginas del original y decisiones deductivas para la revision profesional, esta en `Doc/Cotejo_original.md`. Lo que sigue se conserva como registro de la primera evaluacion. Donde contradice al cotejo, vale el cotejo; en particular, la seccion 2 (logica de recomendacion) y la tabla de nombres de la escala.

Los rangos se extrajeron con `temp/extraer_rangos.py` buscando en cada proceso la frase "oscila actualmente entre (a) ... y (b) ...", y se verificaron leyendo cada seccion.

## 1. Rangos y fidelidad de los procesos

Nombre = el del cuaderno. Pag. = pagina del indice del cuaderno.

| # | Proceso (cuaderno) | Pag. | En la app | Rango segun el libro | Pasos de la app fieles? | Observaciones |
|---|---|---|---|---|---|---|
| 1 | Un torrente de apreciacion | 29 | Si (1-6) | **1-5** (Alegria ... Optimismo) | Si, en lo esencial | Corregir el max a 5. El libro pide quedarse en cada objeto hasta que la sensacion crezca y recien ahi pasar a otro; si el proceso incomoda, dejarlo y elegir uno de numero mayor. |
| 2 | La caja magica de creacion | 37 | No | 1-5 | - | Practica continua (caja fisica con recortes, "Lo que contiene esta caja EXISTE"). |
| 3 | El taller creativo | 43 | No | 1-5 | - | 4 categorias fijas: Mi cuerpo, Mi casa, Mis relaciones, Mi trabajo. Por cada una, deseos espontaneos y el *por que* de cada deseo (el *cuando/como/quien* agrega resistencia). Semanal un mes, luego mensual. |
| 4 | La realidad virtual | 55 | No | 1-8 | - | Elegir escena placentera (lugar, hora, clima, ropa, quien esta, animo, dialogo breve), sentirse bien y salir. No usarla para arreglar algo que existe. |
| 5 | El juego de la prosperidad | 65 | No | 1-16 | - | Practica de varios dias: el dia N se depositan N x 1.000 en una cuenta imaginaria y se gastan con cheques descriptos. |
| 6 | El proceso de meditacion | 71 | No | 1-22 | - | 10-15 min, lugar tranquilo, foco en la respiracion, soltar los pensamientos. |
| 7 | Evaluar los suenos | 81 | No | 1-22 | - | Intencion al acostarse; al despertar registrar lugar, personas, que hacias y sobre todo como te sentias. Derivar al proceso 22 si se quiere cambiar esa emocion. |
| 8 | El libro de los aspectos positivos | 89 | No | 1-10 | - | Por cada sujeto: "Que me gusta de ti? Por que te quiero tanto? Cuales son tus aspectos positivos?". 20 min el primer dia. |
| 9 | Escribir el guion | 97 | No | **2-6** (coincide con "2-6 segun fuentes") | - | Protagonista vos, personajes, escena con detalle tal como querés que ocurra, en tono de juego. |
| 10 | El proceso del tapete | 101 | No | 2-11 | - | Hoja en dos columnas: "Cosas que debo hacer hoy" / "Cosas que me gustaria que hiciera el Universo". |
| 11 | Crear segmentos | 107 | Si (4-11) | **4-11** (confirmado) | Si | Agregar dos reglas del libro: hacerlo sintiendose bien, y si el segmento trae algo desagradable usar un proceso del 13 al 22. Frase guia: "Esto es lo que deseo de este periodo. Lo deseo y lo espero". |
| 12 | Seria estupendo que... | 115 | No | 4-16 | - | Lista de frases "Seria estupendo que...", suaves, sin plazo. |
| 13 | Que pensamiento hace que te sientas mejor? | 121 | Si (8-17) | **4-17** | **No** | El libro no compara pares. Pide: 1) escribir como te sentis ahora (varias frases), 2) "Voy a centrarme en pensamientos que me hagan sentir mejor", 3) escribir pensamientos de a uno y marcar cada uno **Mejor / Igual / Peor** respecto del inicio. Requiere un tipo de paso nuevo. |
| 14 | Ordenarlo todo para obtener mayor claridad | 129 | No | 4-17 | - | Practica fisica: cajas numeradas, "es importante para mi experiencia inmediata?", registrar objeto -> caja. Es un inventario. |
| 15 | El proceso de la cartera | 135 | No | 6-16 | - | Llevar un billete de 100 y "gastarlo" mentalmente muchas veces en el dia. Practica continua. |
| 16 | Pivotar | 141 | No | 8-17 | - | "Ahora ya se lo que no deseo, que es lo que deseo?". Version minima: "Lo que deseo es sentirme bien". |
| 17 | La rueda de la concentracion | 149 | Si (10-17) | **8-17** | Si, en lo esencial | Corregir el min a 8. El centro se expresa *como querés sentirte*. Frases generales (las especificas "te tiran de la rueda"), unos 17 segundos con cada una, 12 frases en posicion de reloj. |
| 18 | Buscar nuevas sensaciones | 161 | No | **9-17** (coincide con "9-17 segun fuentes") | - | Imaginar o recordar que el deseo ya se cumplio y sentir sus detalles. |
| 19 | Liberate de tu resistencia para no endeudarte | 165 | No | 10-22 | - | Practica continua: cuaderno con una columna por pago mensual (cuota y saldo), afirmacion de cumplir, pagar el doble de la cuota menor. |
| 20 | Delegar en el gerente | 173 | No | 10-17 | - | Metafora del gerente (Ley de Atraccion): fijar el deseo y delegar; actuar solo por inspiracion. |
| 21 | Reivindicar tu estado natural de salud | 177 | No | **10-22** (coincide) | - | 15 min acostado: leer despacio una lista de afirmaciones (con tres extra si hay dolor), luego relajarse y respirar. |
| 22 | Ascender por la Escala Emocional | 187 | Si (15-22) | **17-22** | Parcial | Corregir el min a 17. El libro: 1) ubicar la emocion por biseccion ("poderoso o impotente?", "impotencia o frustracion?"...), 2) escribir frases y **despues** rotular que emocion expresa cada una, buscando alivio leve. La app hace lo inverso (elige escalon y luego escribe) y limita a 1-3 escalones; el ejemplo del libro salta 22 -> 21 -> 18 -> 17 -> 15. |

Resumen: los 22 rangos quedan confirmados con el cuaderno. Hay 4 correcciones en los procesos cargados (#1, #13, #17, #22) y 3 de los rangos "segun fuentes" coinciden (#9, #18, #21).

### Cobertura de la escala con los rangos del libro

Todos los niveles quedan cubiertos. Los extremos:
- Niveles 18 a 22: solo #6, #7, #19, #21 y #22.
- Nivel 10: 16 procesos a la vez. La lista sin filtro deja de ser util: hace falta ranking y limite.

### Nombres de la escala

La traduccion del cuaderno difiere de la app en varios niveles:

| n | App | Cuaderno |
|---|---|---|
| 1 | Alegria / Conocimiento / Empoderamiento / Libertad / Amor / Aprecio | Alegria / Conocimiento / Poder Personal / Libertad / Amor / Apreciacion |
| 3 | Entusiasmo / Ansia / Felicidad | Entusiasmo / Ilusion / Felicidad |
| 4 | Expectativa positiva / Creencia | Expectativas Positivas / Creencia |
| 13 | Duda | Dudas |
| 14 | Preocupacion | Inquietud |
| 15 | Culpar a otros | Culpabilidad |
| 17 | Enojo | Ira |
| 19 | Odio / Furia | Odio / Rabia |
| 21 | Inseguridad / Culpa / Indignidad | Inseguridad / Remordimientos / Falta de autoestima |
| 22 | Miedo / Duelo / Depresion / Desesperacion / Impotencia | Temor / Desconsuelo / Depresion / Desesperacion / Impotencia |

Ojo con el 15: el cuaderno dice "Culpabilidad", pero en el ejemplo del proceso 22 se usa para "culpar a otro" (Blame en el original). Con "Culpabilidad" se confunde con el 21 (Remordimientos = Guilt). La app lo resolvia mejor.

## 2. Logica de recomendacion

> **Reemplazada por el cotejo con el original** (`Doc/Cotejo_original.md`, seccion 1). El original (p. 65-66) indica ofrecer los procesos aplicables **de menor a mayor numero**, sin puntaje de efectividad. Un proceso se discontinua si, despues de unos minutos, la persona no se siente **igual o mejor** que al empezar: sentirse igual cuenta como exito. En ese caso se pasa al siguiente de numero mayor. La tabla siguiente queda como registro de la propuesta anterior.

| Regla actual | Evaluacion | Propuesta |
|---|---|---|
| Meta: subir 1 a 3 escalones | Fiel: el libro insiste en "una ligera sensacion de alivio" y en que no se accede a emociones lejanas. | Mantener. En el proceso 22 permitir saltos mayores, como en el ejemplo del libro. |
| Recomendar los procesos cuyo rango incluye el nivel | Fiel. | Mantener, con ranking y tope (3 visibles + "ver todos"). |
| Ordenar por efectividad personal (promedio de escalones) | Razonable, pero con 1 sesion un proceso queda arriba o abajo para siempre, y mezcla sesiones de otros niveles y temas. | Promedio suavizado (con pocos datos pesa poco) y ponderado por cercania del nivel inicial. |
| Desempate: confirmado, luego minutos | "confirmado" pierde sentido: los 22 rangos estan confirmados. | Reemplazar por: (a) coincidencia de tema (etiquetas: dinero, salud, cuerpo, relaciones, trabajo, orden, suenos), (b) rango mas angosto primero (#6 y #7 cubren 1-22 y son genericos). |
| Si no subio: "proba otro proceso del rango" | El libro da una regla concreta: si un proceso incomoda o no mejora, **elegir uno de numero mayor**. | Aplicarla: tras una sesion sin mejora, priorizar procesos con # mayor que el usado. |
| Aviso nivel 22 o 3 de las ultimas 5 sesiones | Correcto. | Mantener. Ademas, aviso fijo en #21: complementa y no reemplaza la atencion medica (el texto del libro afirma que cualquier enfermedad puede sanar en dias). |

## 3. Procesos que no son una sesion

El modelo de la app (nivel inicial -> pasos -> nivel final) encaja con 17 procesos. Otros 5 son practicas de varios dias con estado propio:

| # | Practica | Estado que necesita guardar |
|---|---|---|
| 2 | Caja magica | Lista de deseos (y a futuro, imagenes) |
| 5 | Juego de la prosperidad | Dia N, deposito N x 1.000, compras con monto |
| 14 | Ordenarlo todo | Inventario objeto -> caja |
| 15 | La cartera | Compras mentales del dia y total acumulado |
| 19 | Deudas | Columnas: concepto, cuota, saldo |

Propuesta generica (sin logica por proceso en el codigo): un tipo de paso `registro` con campos definidos en el JSON, cuyas entradas persisten entre sesiones del mismo proceso, y la variable `{dia}` (numero de sesion de ese proceso) disponible en los textos.

## 4. Tipos de paso

| Tipo | Estado | Usado por |
|---|---|---|
| info, texto, lista, temporizador, reevaluar | Existen | Casi todos |
| rueda | Existe | 17 |
| comparar | Existe, pero ningun proceso del libro lo usa asi | Se puede retirar |
| escalon | Existe; cambiar a "frase primero, emocion despues" y sin tope de 3 | 22 |
| calificar | Nuevo: frases de a una marcadas Mejor / Igual / Peor | 13 (y opcional 16) |
| porques | Nuevo: items con sus "por que" | 3, 8 |
| columnas | Nuevo: dos listas lado a lado | 10, 20 |
| nivel | Nuevo: elegir un nivel de la escala dentro del proceso (con biseccion opcional) | 7, 22 |
| registro | Nuevo: lista persistente con campos | 2, 5, 14, 15, 19 |

## 5. Criterios tecnicos (sobre `PEDIDO_claude_code.md`)

- **PWA sin build:** sigue siendo adecuada para Android. Se prueba en el celular via GitHub Pages sin tienda.
- **Recordatorios:** varios procesos son "a lo largo del dia" (#11, #15, #16). Una PWA no puede programar notificaciones locales de forma confiable. Si los recordatorios importan, Capacitor deja de ser "mas adelante" y pasa a la fase 2. `almacen.js` como unica capa de datos sigue siendo la decision correcta.
- **Offline real:** la fuente Figtree viene de Google Fonts; hay que servirla localmente o el service worker no la tendra sin conexion.
- **Datos sensibles:** el historial es un diario emocional. Esta bien que quede solo en el dispositivo. El respaldo `.json` sale en texto plano: conviene avisarlo o cifrarlo con una clave.
- **Derechos de autor:** los pasos deben seguir siendo resumenes propios, no texto copiado del libro. El catalogo cita la pagina del cuaderno como fuente.
- **Pruebas:** el recomendador y el validador del catalogo son funciones puras; se pueden probar con `node --test` sin dependencias.
