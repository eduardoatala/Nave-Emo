
## Consulta de diseño para mantenimiento de datos:
```
Creo que debería existir el usuario emocional y el usuario auditor (paciente - terapeuta, seguramente en reuniones en donde se revisen lo realizado y se acuerde con el paciente trabajando sobre su dispositivo)
- los temas, entiendo que agrupan sesiones... el auditor podría limpiar un tema y/o dejarlo en un estado inactivo.
- las sesiones discontinuadas o que el auditor considere mal realizadas o que necesitan reacerse tambien podría considerarse limpiarlas
- incluso resetear los datos de la app para que reinicie el método. Talvez con opcion de guardarlos inactivos para consulta.
* Salvo error en el uso de la app todos los registros realizados por el usuario son información a resguardar.

Otras dudas:
- Los temas se puede escribir cualquier cosa? O son los del catalogo? Que pide el libro al respecto?
- De donde borro los datos para resetear la app?, donde están guardados?, no suben a git, no?
- run uv con F5
- reconsiderar utilidad de registr de costos
```

Respondo por partes: primero cómo encaja cada idea con lo que ya existe y lo que está pendiente, y al final las decisiones que necesito que tomes.

## 1. Usuario emocional y usuario auditor

**Cómo encaja con lo que ya existe**
- La fase 4 ya tiene previsto un "modo administrador" con PIN. Pero está pensado para editar **el método** (el catálogo). Tu propuesta le suma otro uso: mantener **los datos del paciente**. Las dos cosas pueden ir detrás del mismo acceso, en dos secciones: "Método" y "Datos del paciente".
- El libro no habla de un terapeuta, porque es de autoayuda. Este rol es una decisión de producto y conviene sumarlo a lo que revisa la psicóloga.
- El PIN no protege de verdad: el celular es del paciente. Solo sirve para evitar cambios por accidente (el plan ya lo dice).

**Tu regla "todo registro se guarda, salvo error de uso"** lleva a esto: por defecto, el auditor **marca** y no borra. Borrar de verdad queda solo para un error de uso, con confirmación y anotado en un registro.

| Acción del auditor | Cómo se guarda | Qué cambia en la app |
|---|---|---|
| Anular una sesión (mal hecha, hay que repetirla) | Un campo nuevo `revision: {fecha, motivo}`. No uso `estado`, que ya separa completa de discontinuada y lo carga el paciente | Sigue en el historial con el chip "anulada" y deja de contar para recomendaciones y efectividad |
| Pasar un tema a inactivo | Necesita que el tema sea un dato propio con su estado (ver punto 2) | Deja de sugerirse al empezar; su historial se sigue viendo |
| Reiniciar el método | "Ciclos": cada sesión guarda a qué ciclo pertenece, y reiniciar abre uno nuevo | Los ciclos anteriores quedan para consultar. No se copia ni se borra nada |
| Cualquiera de las anteriores | Un asiento igual a los ajustes de la fase 4 (`fecha, autor, qué, antes, después, motivo`) | Queda un rastro de quién cambió qué y por qué |

**Qué afecta de lo pendiente**
- **Fase 3 (IndexedDB):** es el momento de definir temas, `ciclo` y `revision`, así los datos se migran una sola vez. Si se agregan después, hace falta una segunda migración.
- **Fase 4:** se agrega la sección "Datos del paciente".
- **Recomendador:** las sesiones anuladas y las de ciclos cerrados tienen que quedar afuera. Conviene filtrarlas en un solo lugar antes de llegar al recomendador, así [js/recomendador.js](js/recomendador.js) no cambia.
- **P2:** se toca con esto. Un auditor podría anular una discontinuada, y entonces tampoco se contaría aparte.

`✶ Insight ─────────────────────────────────────`
- Marcar en vez de borrar es lo habitual cuando los datos tienen valor clínico o legal: el historial no se pierde y cada decisión deja rastro. A cambio, todas las consultas tienen que saber qué es "vigente".
- Por eso conviene que ese filtro viva en un único lugar (por ejemplo, una función `sesionesVigentes()`). Si cada módulo filtra por su cuenta, tarde o temprano alguno se olvida y una sesión anulada vuelve a pesar en la recomendación.
`─────────────────────────────────────────────────`

## 2. Temas: ¿texto libre o del catálogo?

- **Hoy** el tema es texto libre. El catálogo no trae una lista de temas: solo tiene `etiquetas`, que son palabras que, si aparecen en lo que escribiste, ponen el chip "para este tema".
- **Qué dice el libro:**
  - El lugar en la escala es **por tema**: uno puede estar en un nivel con un tema y en otro con otro (Original, p. 42 y p. 56).
  - Los procesos se aplican al tema que uno elija (Original, p. 76).
  - Cada tema tiene dos caras: lo que se desea y su falta (Original, p. 31).
  - No hay una lista cerrada. La única excepción es el Taller creativo, que trabaja sobre cuatro áreas fijas: cuerpo, hogar, relaciones y trabajo (Original, p. 74).
- **Un problema que ya existe:** "Trabajo", "trabajo" y "el trabajo" cuentan como temas distintos. Además hay una inconsistencia:
  - El historial agrupa los temas distinguiendo mayúsculas ([js/vistas.js:147](js/vistas.js#L147)).
  - En cambio, el chip "la última vez te sentiste peor" no las distingue ([js/recomendador.js:68-69](js/recomendador.js#L68-L69)).
- **Lo que recomiendo:** dejar el texto libre (es lo que pide el libro), pero sugerir los temas que ya usaste. Cada tema se crea la primera vez que lo escribís. Eso permite que el auditor lo pase a inactivo, lo renombre o junte dos que son el mismo.

## 3. ¿Dónde están guardados los datos?

- Están **en el navegador** (localStorage), bajo las claves `egn.sesiones`, `egn.registros` y `egn.catalogo`. El único archivo que las usa es [js/almacen.js](js/almacen.js).
- **No suben a git ni van en el RAR.** Viven en el perfil del navegador, no en la carpeta del proyecto.
- **Cada "origen" tiene sus propios datos.** Chrome con `localhost:8000`, Edge, otro puerto, el celular y, más adelante, GitHub Pages tienen cada uno su propio historial. Por eso el trabajo y la casa ya tienen historiales distintos.
- **Para borrarlos hoy:**
  1. Si querés guardar una copia, usá antes el botón que copia el historial.
  2. Apretá F12 y entrá en Application → Local Storage → `http://localhost:8000`.
  3. Borrá las claves `egn.*`. Si borrás solo `egn.catalogo`, la app vuelve al catálogo del repo.
- **Un riesgo:** si alguien borra los datos de navegación del navegador, también se borra el historial. En el celular eso puede pasar de verdad, y por eso la fase 3 incluye importar y exportar.

## 4. Levantar la app con F5

Se arma con dos archivos en `.vscode/`:
- `tasks.json` levanta el servidor con `uv` en segundo plano.
- `launch.json` abre Chrome o Edge en `localhost:8000` con el depurador de VS Code conectado. Así se pueden poner puntos de pausa en el JS sin instalar Node.

Un detalle: `.vscode/` está en `.gitignore`. Para tenerlo en los dos PCs habría que dejar pasar esos dos archivos, que no tienen nada secreto.

## 5. ¿Sirve el registro de costos?

Hay dos filas en [Extras/Seguimiento/Costos_fases.md](Extras/Seguimiento/Costos_fases.md).
- **A favor:**
  - Muestra qué tipo de trabajo gasta más plan. Por ejemplo, la sesión 2 leyó 15,6 millones de tokens de caché, la señal de un contexto largo.
  - Ayuda a elegir el modelo.
  - Te da datos sobre cómo se desarrolla con IA, que es algo que te interesa.
- **En contra:**
  - Los porcentajes de `/usage` se anotan a mano y son aproximados, porque esas ventanas suman también otros proyectos.
  - El "costo API equivalente" no es lo que pagás con un plan fijo.
  - Agrega un paso al cierre.
- **Opciones:**
  - (a) Dejarlo como está.
  - (b) Dejar solo lo que se calcula solo (tokens, commits, resultado) y sacar `/usage`.
  - (c) Sacarlo.
- **Recomiendo (b).** Ese cambio se hace en el plugin `sesion`, que está en otro repo, o en `.claude/sesion.json`. Antes de tocar nada reviso cómo lo maneja el plugin.

`✶ Insight ─────────────────────────────────────`
- Que los datos dependan del "origen" es una regla de seguridad del navegador, no algo de la app. Por eso la PWA publicada va a arrancar con el historial vacío aunque ya la hayas probado en local: exportar e importar (fase 3) es la única forma de pasar datos de un lado al otro.
`─────────────────────────────────────────────────`

## Decisiones que necesito antes de seguir

1. Que el auditor **marque y no borre**, y que borrar de verdad quede solo para errores de uso, con motivo y registro. ¿De acuerdo?
2. Temas: ¿texto libre con sugerencias, donde cada tema se crea al usarlo y puede pasar a inactivo, o texto libre como hoy?
3. Reinicio por **ciclos**, con los anteriores para consultar. ¿De acuerdo?
4. ¿El mismo PIN para editar el método y para los datos del paciente, o dos PIN distintos (psicóloga del método y terapeuta del paciente pueden no ser la misma persona)?
5. La diferencia con las mayúsculas en los temas, ¿la corrijo ahora o va junto con el cambio de temas?
6. F5: ¿armo los dos archivos y los subo a git, o los dejo solo en este PC?
7. Costos: ¿(a), (b) o (c)?

Cuando decidas, lo agrego a las fases 3 y 4 de [Doc/Plan_fidelidad_admin_docs.md](Doc/Plan_fidelidad_admin_docs.md), y lo que toque el método lo anoto para la auditoría.

```
Decisiones:
1. Si, de acuerdo.
2. Si, texto libre con auditoría y con sugerencias... aclarando que un tema nuevo tiene su propio analisis emocional.
3. Si, ciclos con consulta de anteriores y solo uno activo.
4. Lo que resulte menos complicado, no es lo mismo editar el metodo que auditar al paciente.
5. La decisiones de oportunidad para el desarrollo te las dejo a vos.
6. Los relativo a vscode debería viajar en el rar y una PC avisar a otra del cambio para que lo considere localmente... cada implmentación localemente podrías diferir.
7. Costos b. La Api ya quedó claro que no me conviene. Lo que no me queda claro en base a ese registro es si puedo deducir de sus valores si aumentar el uso de mi plan sin riesgo de quedarme sin  credito antes de na renovación. Actualmente las sesiones de 5h no me preocupan pues no tengo nada urgente cotidiano y las semanales comparo el porcentaje de uso con la altura de las semana. Ademas ahora hay un 2x de uso para las nuevas versiones de los modelos... tambien usar duet... ¿es suficiente con mi control de uso semanal?
```

Listo: las decisiones 1 a 6 quedaron aplicadas. La 7 necesita una confirmación tuya, porque al responder tu pregunta cambió un poco mi recomendación.

## Lo que hice

- **Plan** ([Doc/Plan_fidelidad_admin_docs.md](Doc/Plan_fidelidad_admin_docs.md)):
  - **Fase 3:** el esquema de datos completo.
    - Los temas, con la aclaración de que un tema nuevo tiene su propio análisis emocional (Original, p. 42 y p. 56).
    - Los ciclos, con uno solo activo y los anteriores para consultar.
    - La anulación de sesiones.
    - Un único filtro de "sesiones vigentes", así el recomendador no cambia.
  - **Fase 4:** el área "Paciente", con sus acciones, el registro con motivo obligatorio y los puntos para revisar con la psicóloga.
- **F5:** [.vscode/tasks.json](.vscode/tasks.json) levanta el servidor con `uv` y [.vscode/launch.json](.vscode/launch.json) abre Edge con el depurador. Hay dos opciones en el menú de F5: la app y `pruebas.html`. También lo anoté en [Doc/README.md](Doc/README.md). Todavía no lo probé: falta que aprietes F5.
- **Aviso para casa** en [HANDOFF.md](HANDOFF.md): el plugin ya maneja `.vscode/` como vos querías. Viaja en el RAR, en casa queda en `temp/otro_pc/` sin pisar nada y `/sesion:iniciar` avisa si difiere.

## Lo que decidí (puntos 4 y 5)

- **Dos PIN con el mismo mecanismo:** uno para "Método" y otro para "Paciente". Para programar cuesta lo mismo que uno solo, y respeta que pueden ser personas distintas.
- **Registros separados:** lo que hace el auditor es dato privado del paciente. Queda en el dispositivo y nunca llega al repo, a diferencia de los ajustes del método.
- **Mayúsculas en los temas:** se corrige en la migración de la fase 3, al agrupar los temas por nombre normalizado. Corregirlo ahora sería trabajo que esa misma fase reemplaza.

`✶ Insight ─────────────────────────────────────`
- El servidor nunca termina, así que VS Code no puede esperar a que acabe para abrir el navegador. El `problemMatcher` con `beginsPattern`/`endsPattern` le avisa que el servidor ya está listo cuando aparece "Serving HTTP". Por eso agregué `-u` (salida sin buffer): sin eso, Python retiene ese texto y F5 se quedaría esperando.
- El Edge que abre F5 usa su propio perfil, así que tiene **otro historial**. Si no aparecen tus sesiones, no se perdieron: están en el navegador de siempre.
`─────────────────────────────────────────────────`

## Tu pregunta: ¿alcanza con controlar el uso semanal?

**Sí, y es mejor que la tabla.** Un detalle para que la comparación sea exacta: la semana no arranca el lunes, sino cuando se reinicia tu límite. La tabla anota "reinicia mié 19:00", así que se cuenta desde ahí.

**Una regla simple para saber si podés usar más:**
- Proyección al fin de semana = % usado × 100 / % de la semana transcurrida.
- Ejemplo: a mitad de semana con 40% usado, la proyección es 80%. Tenés unos 10 puntos de margen si dejás 10% de resguardo.
- Si llegás al límite, el uso queda bloqueado hasta el reinicio. No se pierde nada de lo que ya pagaste.

**Qué te puede aportar la tabla:** solo el tamaño de cada tipo de sesión. Por ejemplo: "una sesión como la 2 se llevó cerca de X% semanal". Sirve para preguntarte "¿me alcanza para otra sesión grande esta semana?". Tiene dos límites:
- El porcentaje de una sesión incluye lo que hiciste en otros proyectos en ese rato.
- Los tokens no se pueden pasar a porcentaje, porque cada modelo pesa distinto en el plan.

**Sobre el 2x y "duet":**
- No tengo confirmados los términos de esa promoción. Si los límites están duplicados por un tiempo, los porcentajes de estas semanas muestran más o menos la mitad de lo normal. Cuando termine, el mismo trabajo te va a pesar el doble. No los tomes como referencia para subir tu uso de forma permanente.
- "Duet" no sé qué es. ¿Me contás cómo lo estás usando?

**Por eso ajusto mi recomendación:** en vez de (b) tal como estaba, propongo **(b′)**:
- Quitar la columna "Plan 5h %" (no te preocupa).
- Quitar la columna "Costo API eq. USD" (ya sabés que la API no te conviene).
- Mantener tokens, commits y resultado.
- Mantener solo "Plan semanal %" como inicio → fin, que es lo único que responde tu pregunta. En VS Code se carga a mano: la barra de estado que lo toma sola solo funciona en la terminal (acá el log no existe).

Este cambio va en el plugin `sesion` (`C:\PIA\claude-plugins`), que usan también tus otros proyectos. Lo haría como una opción en `.claude/sesion.json` de cada proyecto, para no cambiar la tabla de los demás.

¿Aplico (b′) en el plugin `sesion` como opción de cada proyecto, o preferís la (b) original, sin ningún porcentaje del plan?

```
antes, el uso diaro no me interesa ahora porque no tengo tareas urgentes... eso puede cambiar
Sin embargo entiendo que los porcentajes de uso de lo tokens son por proyecto... y no me determinan el criterio de uso diario ni semanal pueso solo me fijo en el porcentaje... 
Si es asi, registrar los porcentajes por proyecto son una referencia para saber si es la sesion de ese proyecto la que más influyó y compara con el registro de otro proyecto...

No, lo que está sobrando es la carga de los porcentajes, uso al mismo tiempo 2 proyectos y chat, cloude in chrome (y busco usarlo aún mas). 
Es al reves, sirve más api y obviamente los tokens.
Y que quede en el plugin para todos los proyectos.
```

Listo: el plugin quedó commiteado y subido a `origin/main` en el commit `cc19625`, "Plugin sesion 0.3.0: costos sin porcentajes del plan". Su rama `main` quedó igual que la remota. Git avisó que convertiría los saltos de línea al formato de Windows; es normal en tu configuración y no cambia el contenido. En el [HANDOFF.md](HANDOFF.md) actualicé el aviso para casa con ese commit.

**Antes del próximo `/sesion:cerrar`:** abrí el diálogo de `/plugin` y actualizá el plugin `sesion`, así Claude Code deja de usar su copia vieja. Si no, el cierre va a seguir pidiendo los porcentajes de `/usage`.

`✶ Insight ─────────────────────────────────────`
- El plugin vive en dos lugares: el repo de origen, donde se edita y se sincroniza entre PCs con git, y la copia que Claude Code instala y ejecuta. Por eso hay dos pasos, `git push`/`pull` y actualizar el plugin, y cada PC tiene que hacer el segundo por su cuenta.
`─────────────────────────────────────────────────`

