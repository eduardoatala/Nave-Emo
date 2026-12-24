# Cotejo de la app con el libro original

Documento de trabajo para la revisión metodológica. Compara tres fuentes:

- **Original**: *Ask and It Is Given*, Esther y Jerry Hicks (PDF en inglés, `datos/Ask_And_It_Is_Given_pdf.pdf`). Es la fuente primaria.
- **Cuaderno**: *Cuaderno de trabajo de Pide y se te dará* (español). Es la fuente secundaria, usada para los nombres en castellano.
- **App**: `data/catalogo.json`, versión 2.

Convenciones:

- "Original, p. N" se refiere a la **página del PDF** (de 134), no a la numeración de la edición impresa.
- Las referencias al original son paráfrasis en castellano, no citas textuales: el libro tiene derechos de autor. El término en inglés aparece entre paréntesis solo cuando hace falta para el cotejo.
- **[D-n]** marca una *decisión deductiva*: un punto en el que el libro no fija algo y la app tuvo que elegir. Se listan juntas al final para la revisión.

---

## 1. Criterios generales del método

| Tema | Qué dice el original | Página | Cómo lo aplica la app hoy | Ajuste propuesto |
|---|---|---|---|---|
| Orden de los procesos | Cuanto más cerca de sentirse bien está la persona, más efectivos son los procesos de número bajo. Cuanto más lejos, más alto tiene que ser el número. Quien está muy lejos puede no encontrar alivio en los primeros cinco o seis. | 65-66 | Ordena por un puntaje (vacío) y después por número. | Los aplicables se ofrecen **de menor a mayor número**. |
| Cuándo cambiar de proceso | Si después de unos minutos no te sentís **igual o mejor** que al empezar, dejalo y elegí otro de número mayor. Se repite en cada proceso; en el #1 agrega: si no sentís que el impulso crece o si el proceso te molesta. | 66, 68 | Evalúa solo al final. Trata "sin mejora" (igual) como fallo. | Sentirse **igual cuenta como éxito**. Agregar un control "a los pocos minutos" **durante** el proceso: si la respuesta es "peor", se discontinúa y se ofrece el siguiente de número mayor. |
| Qué es éxito | Importa encontrar **algún alivio**, aunque sea leve, y saber que vino de un esfuerzo deliberado. No importa cuán bien ni cuán rápido. | 66 | El resultado muestra la diferencia de niveles. | Mantenerlo. Agregar en el resultado el mensaje de que un alivio leve ya es avance. |
| Actitud | Tomar los procesos como un juego, con liviandad: cuanto más lúdico, menos resistencia. | 66 | Implícito en los textos. | Explicitarlo en la introducción de la app y en el manual. |
| Precisión de las palabras | Las etiquetas de la escala no son exactas para todos. Lo que importa es buscar un sentimiento mejor, no la palabra justa. | 57, 127 | La escala se presenta como lista cerrada. | Aclararlo en la pantalla de elección de nivel. |
| Punto Fijo Emocional (set-point) | Es la emoción más practicada sobre un tema. Puede ser distinta según el tema (dinero, salud, etc.). | 37, 131 (glosario) | Se pide un nivel por sesión, junto con el tema. | Mantenerlo: el nivel se pide **para ese tema**. |
| Cadena de alivio | La rabia alivia la depresión, el temor y la culpa; la venganza alivia la rabia; el enojo, la venganza; culpar, el enojo; el agobio, el culpar; la irritación, el agobio; el pesimismo, la irritación; la esperanza, el pesimismo; el optimismo, la esperanza; la expectativa positiva, el optimismo; la alegría, la expectativa positiva. | 59 | El paso `escalon` del #22 deja elegir cualquier emoción. | Mostrar la cadena como guía en el #22. **No** forzar niveles contiguos: la cadena salta niveles. |

## 2. Escala de Guía Emocional (Original, p. 57)

Regla aplicada: traducción fiel al original. Donde el cuaderno ya equivale, se conserva su palabra.

**Estado:** el usuario confirmó todas las propuestas de esta tabla el 2026-12-23 (D-14). Se aplican en el catálogo v3 (fase 2).

| N | Original | Cuaderno | Propuesta | Motivo |
|---|---|---|---|---|
| 1 | Joy/Knowledge/Empowerment/Freedom/Love/Appreciation | Alegría / Conocimiento / Poder Personal / Libertad / Amor / Apreciación | sin cambio | Equivale. |
| 2 | Passion | Pasión | sin cambio | |
| 3 | Enthusiasm/Eagerness/Happiness | Entusiasmo / Ilusión / Felicidad | sin cambio | |
| 4 | Positive Expectation/Belief | Expectativas Positivas / Creencia | Expectativa positiva / Creencia | El original va en singular. |
| 5 | Optimism | Optimismo | sin cambio | |
| 6 | Hopefulness | Esperanza | sin cambio | |
| 7 | Contentment | Satisfacción | sin cambio | |
| 8 | Boredom | Aburrimiento | sin cambio | |
| 9 | Pessimism | Pesimismo | sin cambio | |
| 10 | Frustration/Irritation/Impatience | Frustración / Irritación / Impaciencia | sin cambio | |
| 11 | "Overwhelment" | Agobio | sin cambio | El original usa una palabra inventada; el glosario la define como enfocarse a la vez en lo que se quiere y en la incapacidad de lograrlo. |
| 12 | Disappointment | Decepción | sin cambio | |
| 13 | Doubt | Dudas | Duda | Singular, como el original. |
| 14 | Worry | Inquietud | **Preocupación** | *Worry* es preocupación. "Inquietud" es más leve y ambigua. |
| 15 | Blame | Culpabilidad | **Culpar / Reproche** | **Error de sentido.** *Blame* es atribuir la culpa a otro (emoción dirigida hacia afuera). "Culpabilidad" es *guilt*, que el original ubica en el 21. El ejemplo de la p. 128 lo confirma: la persona culpa a la enfermera, y eso le da alivio frente a su propia culpa. |
| 16 | Discouragement | Desánimo | sin cambio | |
| 17 | Anger | Ira | **Enojo** | El original distingue *anger* (17) de *rage* (19). "Ira" se acerca a la rabia; "enojo" conserva la diferencia. |
| 18 | Revenge | Venganza | sin cambio | |
| 19 | Hatred/Rage | Odio / Rabia | sin cambio | |
| 20 | Jealousy | Celos | sin cambio | |
| 21 | Insecurity/Guilt/Unworthiness | Inseguridad / Remordimientos / Falta de autoestima | **Inseguridad / Culpa / Sentirse sin valor** | *Guilt* es culpa, no remordimiento. *Unworthiness* es sentirse indigno o sin valor, más que falta de autoestima. |
| 22 | Fear/Grief/Depression/Despair/Powerlessness | Temor / Desconsuelo / Depresión / Desesperación / Impotencia | Temor / Duelo / Depresión / Desesperación / Impotencia | *Grief* en el ejemplo del libro es el duelo por una muerte (p. 128). "Desconsuelo" es aceptable; "duelo" es más preciso. |

## 3. Procesos

Los **22 rangos del original coinciden** con los del cuaderno y con la app (verificado con `herramientas/validar_catalogo.py`). Columnas: página en el original y en el cuaderno, y rango.

### #1 Un torrente de apreciación (The Rampage of Appreciation) - Original p. 67 / Cuaderno p. 29 - rango 1-5
- **Original:**
  - Mirar alrededor y elegir algo que agrade sin esfuerzo. Sostener la atención hasta que el buen sentimiento crezca y, recién entonces, pasar a otra cosa.
  - Elegir cosas fáciles de apreciar: no se trata de arreglar lo que molesta.
  - Escribir potencia el proceso, pero no es necesario.
  - Seguir mientras se sienta bien.
  - Si no sentís que el impulso crece, o te molesta, dejalo y pasá a uno de número mayor.
- **App:** fiel (info, lista de 6, temporizador de 1 minuto).
- **[D-1]** La cantidad de ítems (6) y el temporizador de 60 s no están en el libro, que dice "mientras se sienta bien".

### #2 La caja mágica de creación (The Magical Creation Box) - p. 70 / p. 37 - rango 1-5
- **Original:**
  - Caja física linda con la leyenda en la tapa "Lo que contiene esta caja ¡EXISTE!".
  - Recortar imágenes de revistas de lo que se desea y, al echarlas, repetir la leyenda.
  - Si se ve algo deseado fuera de casa, describirlo por escrito y echarlo también.
- **App:** registro persistente con descripción. Adaptación digital fiel a la variante escrita.
- **[D-2]** Sin caja física ni imágenes: la app solo registra texto. Se podría sugerir la caja física como complemento.

### #3 El taller creativo (The Creative Workshop) - p. 72 / p. 43 - rango 1-5
- **Original:**
  - Cuatro hojas: Mi cuerpo, Mi casa, Mis relaciones, Mi trabajo.
  - Lista breve de lo que surge fácil y, por cada deseo, los porqués.
  - El porqué ablanda la resistencia; el cuándo, cómo y quién suele agregarla.
  - Frecuencia: una vez por semana durante un mes, después una vez por mes.
- **App:** fiel (4 pasos `porques` y la frecuencia).
- **[D-3]** 3 deseos por tema es un tope de la app; el libro dice "una lista breve".

### #4 La realidad virtual (Virtual Reality) - p. 76 / p. 55 - rango 1-8
- **Original:**
  - Activar en la mente una escena que haga sentir bien; no usarla para arreglar algo existente.
  - Elegir el lugar, el ambiente (aire, temperatura, hora), quién está, en qué estado de ánimo, y un diálogo breve.
  - Entrar rápido, llegar a sentirse realmente bien y salir: si uno se queda, la mente empieza a querer corregir.
- **App:** fiel.

### #5 El juego de la prosperidad (The Prosperity Game) - p. 80 / p. 65 - rango 1-16
- **Original:**
  - Cuenta corriente imaginaria. El día 1 se depositan 1.000, el día 2, 2.000, y así.
  - Gastarlo con cheques descriptivos (no "ropa", sino algo concreto).
  - Conviene gastarlo en el día, porque mañana hay otro depósito.
  - Beneficio: expandir la imaginación.
- **App:** fiel (registro por día con `{dia*1000}`).
- **[D-4]** La moneda: el libro usa dólares. La app usa números sin moneda.

### #6 El proceso de meditación (The Process of Meditation) - p. 82 / p. 71 - rango 1-22
- **Original:**
  - Lugar tranquilo, ropa cómoda, ojos cerrados, respirar y disfrutar de soltar el aire.
  - Soltar los pensamientos que aparezcan y volver a la respiración, o a un sonido suave.
  - No es para trabajar los deseos sino para aquietar la mente.
  - Cada día **10 a 15 minutos, no mucho más**.
- **App:** fiel (temporizador de 15 min).
- **[D-5]** Ofrecer 10 o 15 minutos a elección, según el libro.

### #7 Evaluar los sueños (Evaluating Dreams) - p. 86 / p. 81 - rango 1-22
- **Original:**
  - Antes de dormir, la intención de descansar y recordar lo importante.
  - Al despertar, quedarse unos minutos recordando, sobre todo **cómo se sentía** en el sueño.
  - Registrar el lugar, las personas, qué hacía uno y qué hacían los otros, y la emoción.
  - Un sueño feo es un aviso que hay que apreciar, no una condena.
  - Para cambiar esa emoción, ir al proceso #22.
- **App:** fiel.

### #8 El libro de los aspectos positivos (The Book of Positive Aspects) - p. 89 / p. 89 - rango 1-10
- **Original:**
  - Cuaderno lindo titulado "Mi libro de aspectos positivos".
  - Por página, alguien o algo que siempre haga sentir bien, con tres preguntas: qué me gusta de vos, por qué te quiero tanto, cuáles son tus aspectos positivos.
  - Escribir sin forzar y releer disfrutando.
  - El primer día, al menos 20 minutos; después, en tramos más cortos.
- **App:** fiel (20 min).

### #9 Escribir el guión (Scripting) - p. 92 / p. 97 - rango 2-6
- **Original:**
  - Hacer de cuenta que uno es guionista y que lo escrito sucederá tal cual.
  - Describir con detalle cómo se quiere que sea.
  - Hacerlo como juego, sin tomarlo en serio, para que no se activen las dudas.
- **App:** fiel.

### #10 El proceso del tapete (The Place Mat Process) - p. 94 / p. 101 - rango 2-11
- **Original:**
  - Una línea al medio del papel.
  - Izquierda: "Lo que voy a hacer hoy" (lo que sí o sí se hará hoy, lo que hay que hacer o se quiere hacer).
  - Derecha: "Lo que me gustaría que hiciera el Universo" (todo lo demás).
  - Notar el alivio al pasar tareas a la derecha.
  - Este proceso no trae apartado "Cuándo usarlo" en el original.
- **App:** fiel.
- **Ajuste menor:** encabezado izquierdo "Lo que voy a hacer hoy", más fiel que "Cosas que debo hacer hoy" (el original pone el acento en la intención, no en la obligación).

### #11 Crear segmentos (Segment Intending) - p. 96 / p. 107 - rango 4-11
- **Original:**
  - Un segmento nuevo empieza cada vez que cambia la intención (suena el teléfono, subís al auto, entra alguien).
  - Antes de entrar, frenar y fijar qué se quiere de ese tramo.
  - Usarlo **cuando ya te sentís bien**; si te sentís mal, primero otro proceso.
- **App:** fiel, con una divergencia: el texto dice "usar antes un proceso del 13 al 22", y el original dice solo "otro proceso".
- **Ajuste:** decir "primero otro proceso (de número mayor)", coherente con la regla general.

### #12 Sería estupendo que... (Wouldn't It Be Nice If...?) - p. 99 / p. 115 - rango 4-16
- **Original:** "Quiero que pase" activa también "y no pasó". "¿No sería lindo que...?" es una forma más suave, con menos resistencia. Se aplica a cualquier tema.
- **App:** fiel.

### #13 ¿Qué pensamiento hace que te sientas mejor? (Which Thought Feels Better?) - p. 101 / p. 121 - rango 4-17
- **Original:**
  - A solas y por escrito.
  - Describir cómo se siente ahora, y después una segunda frase que amplifique ese sentir.
  - Decirse "voy a buscar pensamientos que se sientan un poco mejor".
  - Calificar cada pensamiento como mejor, igual o peor que al empezar. El ejemplo usa también "un poco mejor".
  - No hay respuestas correctas.
- **App:** fiel.
- **[D-6]** Agregar la opción "un poco mejor" a `calificar`.

### #14 Ordenarlo todo para obtener mayor claridad (The Process of Clearing Clutter for Clarity) - p. 104 / p. 129 - rango 4-17
- **Original:**
  - Cajas iguales con tapa y numeradas (sugiere empezar con 20, con 5 o 6 en el centro del ambiente).
  - Ante cada objeto, preguntarse "¿es importante para mi experiencia inmediata?". Si no, va a una caja.
  - Dictar a una grabadora el objeto y el número de caja.
  - Casi no se clasifica.
- **App:** registro con búsqueda. Es el equivalente digital de la grabadora y las fichas.

### #15 El proceso de la cartera (The Wallet Process) - p. 107 / p. 135 - rango 6-16
- **Original:**
  - Un billete de 100 dólares siempre en la billetera, sin gastarlo, sintiendo la seguridad que da.
  - Durante el día, notar todo lo que se podría comprar con él: gastarlo mentalmente 20 o 30 veces equivale a sentir que se gastaron miles.
- **App:** fiel.
- **[D-7]** "Billete de 100 en tu moneda": el valor relativo cambia según el país. Propuesta: "un billete de valor significativo para vos".

### #16 Pivotar (Pivoting) - p. 109 / p. 141 - rango 8-17
- **Original:**
  - Ante una emoción negativa, frenar y decir: "sé lo que no quiero, ¿qué es lo que quiero?".
  - Las dos puntas del palo.
  - El cambio de vibración es gradual.
- **App:** fiel.

### #17 La rueda de la concentración (The Focus Wheel Process) - p. 112 / p. 149 - rango 8-17
- **Original:**
  - De 15 a 20 minutos, cuando hay una emoción negativa fuerte.
  - Un círculo grande y otro chico en el centro.
  - Con los ojos cerrados, identificar lo que no se quiere y lo que se quiere, en términos de sensación ("me siento X y quiero sentirme Y").
  - Alrededor, frases **generales que ya se crean**; si una "te tira de la rueda", no encaja.
  - Sostener cada frase unos 17 segundos.
- **App:** fiel (rueda de 12).
- **[D-8]** El 12 es de la app, inspirado en el reloj del cuaderno. El original no fija la cantidad.

### #18 Buscar nuevas sensaciones (Finding the Feeling-Place) - p. 116 / p. 161 - rango 9-17
- **Original:**
  - Las palabras alegres no sirven si no hay sentimiento.
  - Recordar una época en que se tenía lo deseado, o imaginar que ya se cumplió, y buscar detalles para sentirlo más.
  - El ejemplo es de dinero.
- **App:** fiel.
- **Nombre:** "Buscar nuevas sensaciones" se aparta del original. Propuesta: "Encontrar el lugar de la sensación".
- **Decisión del usuario (2026-12-23, D-15):** "Imaginar la emoción deseada". No es traducción literal; prioriza que el nombre se entienda en castellano. El proceso también admite recordar una época en que ya se tenía lo deseado, no solo imaginarla.

### #19 Liberar la resistencia para quedar libre de deudas (Releasing Resistance to Become Free of Debt) - p. 118 / p. 165 - rango 10-22
- **Original:**
  - Bloc de columnas, una por pago mensual, del más grande al más chico.
  - En cada columna, la cuota (encerrada en un círculo) y el saldo total.
  - Arriba, la afirmación de cumplir todas las obligaciones y, en algunos casos, pagar el doble.
  - En la columna más chica, pagar el doble de la cuota **aunque no alcance para todo**, y sentir orgullo de cumplir la palabra.
- **App:** fiel, con el aviso propio "no es consejo financiero".
- **[D-9] (para revisar):** el original indica duplicar el pago aun sin dinero suficiente para todo lo demás. La app lo reproduce. ¿Se mantiene tal cual, o se agrega "solo si es posible sin desatender otras obligaciones"?
- **Nombre:** el cuaderno dice "para no endeudarte"; el original dice "para quedar libre de deudas". Se propone el del original.
- **Decisión del usuario (2026-12-23, D-15):** se confirma la propuesta, "Liberar la resistencia para quedar libre de deudas".

### #20 Delegar en el gerente (Turning It Over to the Manager) - p. 121 / p. 173 - rango 10-17
- **Original:**
  - Imaginar que se es dueño de una gran empresa con un gerente que resuelve todo con eficacia. Ese gerente es la Ley de Atracción.
  - Pedir con expectativa y confiar.
  - Cuando haga falta una decisión, uno se va a dar cuenta.
  - **No indica escribir nada.**
- **App:** agrega una lista "Le encargo al gerente que..." y una pregunta sobre la acción inspirada.
- **[D-10]** La escritura es un agregado de la app para darle forma al ejercicio. ¿Se mantiene?

### #21 Reivindicar tu estado natural de salud (Reclaiming One's Natural State of Health) - p. 122 / p. 177 - rango 10-22
- **Original:**
  - Acostado, cómodo, unos 15 minutos sin interrupciones.
  - Leer despacio una lista de unas 20 afirmaciones sobre el bienestar natural del cuerpo.
  - Después respirar sin forzar, sin intentar que pase nada.
  - Si hay dolor, agregar tres frases que lo interpretan como señal de mejora.
- **App:** paráfrasis abreviada (9 frases y la frase sobre el dolor), con el aviso propio "no reemplaza la atención médica".
- **[D-11] (para revisar):** el original presenta el dolor como indicador de mejora. Esto puede chocar con criterios de salud. ¿Se mantiene la frase, se suaviza o se acompaña de un aviso más explícito?
- **[D-12]** Paráfrasis abreviada por derechos de autor. Se omitieron, entre otras, las frases sobre "si hubiera sabido entonces lo que sé ahora" y "ya está revirtiendo su curso".

### #22 Ascender por la escala emocional (Moving Up the Emotional Scale) - p. 126 / p. 187 - rango 17-22
- **Original:**
  1. **Identificar la emoción actual acotando por comparación.** Primero, ¿me siento poderoso o impotente? Si es impotente, ¿más impotencia o frustración? ¿Impotencia o preocupación?... hasta poder nombrarla.
  2. Buscar pensamientos que den un leve alivio respecto de esa emoción, en voz alta o por escrito.
  3. Ubicar cada pensamiento en la escala.
  4. Subir un nivel puede llevar uno o dos días.
  - La identificación por comparación está en la p. 127. El ejemplo (p. 128) va de duelo a culpa, rabia, venganza, enojo, culpar, agobio, frustración, esperanza y expectativa positiva.
- **App:** empieza directamente con frases y emoción (paso `escalon`, 8 rondas).
- **Divergencia:** falta el paso 1, la identificación por comparación de extremos. Propuesta: un paso nuevo `acotar` antes del `escalon`, que pregunte por pares cada vez más cercanos.
- **Decisión del usuario (2026-12-23, D-16):** se agrega el paso `acotar`. Se implementa en la fase 2.
- **[D-13]** Las 8 rondas son de la app. El original no fija cantidad.

## 4. Títulos en inglés del catálogo (campo `original`)

Se corrigen para que coincidan con el original:

| # | En la app | En el original |
|---|---|---|
| 3 | Creative Workshop | The Creative Workshop |
| 6 | Meditation | The Process of Meditation |
| 10 | The Placemat Process | The Place Mat Process |
| 14 | Clearing Clutter for Clarity | The Process of Clearing Clutter for Clarity |
| 17 | Focus Wheel | The Focus Wheel Process |
| 19 | Releasing Resistance to Get Out of Debt | Releasing Resistance to Become Free of Debt |

## 5. Decisiones deductivas para la revisión

| Código | Decisión | Estado |
|---|---|---|
| D-0 | Orden de menor a mayor número; "igual" cuenta como éxito; control durante el proceso. | Propuesta basada en el original, p. 65-66. Implementada en la fase 2. |
| D-1, D-3, D-8, D-13 | Cantidades fijas de la app (ítems, rondas, segundos). | Parámetros editables desde el modo administrador. |
| D-2, D-4, D-7 | Adaptaciones al formato digital y a la moneda local. | Propuesta. |
| D-5, D-6 | 10 o 15 min en meditación; opción "un poco mejor". | Propuesta. |
| D-9 | Duplicar el pago de la deuda más chica aun sin dinero suficiente. | **Requiere criterio profesional.** |
| D-10 | Escritura agregada al proceso #20. | Propuesta. |
| D-11 | Interpretación del dolor como señal de mejora (#21). | **Requiere criterio profesional.** |
| D-12 | Lista de afirmaciones del #21 abreviada. | Propuesta. |
| D-14 | Nombres de la escala: 4, 13, 14, 15, 17, 21 y 22 cambian respecto del cuaderno (sección 2). | Confirmado por el usuario (2026-12-23). Aplicado en el catálogo v3. |
| D-15 | Nombres de procesos: #18 "Imaginar la emoción deseada" y #19 "Liberar la resistencia para quedar libre de deudas". | Confirmado por el usuario (2026-12-23); el #18 con redacción propia. Aplicado en el catálogo v3. |
| D-16 | Paso `acotar` nuevo al inicio del #22. | Confirmado por el usuario (2026-12-23). Aplicado en el catálogo v3, con la cadena de alivio (p. 59) como guía antes del `escalon`. |
| D-17 | Campo `cuando` de cada proceso: paráfrasis de las listas "When you want to..." del original. El #10 no tiene esa lista; sus dos entradas salen del texto del proceso (p. 94). | Propuesta (catálogo v3). |
