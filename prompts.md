# Prompts

Aquí van **todos los prompts que lanzaste** para hacer el ejercicio, en el orden en que los
lanzaste, con el modelo y la herramienta de cada uno.

Esto no es papeleo. Lo que se revisa es **cómo pediste las cosas**, no solo lo que salió: un
resultado flojo con un prompt bueno y un resultado flojo con un prompt vago necesitan feedback
distinto, y sin este archivo no se distinguen.

## Cómo rellenarlo

- Un apartado `## Prompt N` por cada prompt.
- **Pega el prompt tal cual lo lanzaste**, dentro del bloque de código, aunque ocupe diez líneas
  y aunque tenga faltas. No lo reescribas para que quede bien: el que arreglaste mentalmente
  después no es el que lanzaste.
- Incluye también los que **no funcionaron**. Suelen ser los más útiles de leer.
- `Modelo` y `Herramienta` en todos. Si cambiaste de una a otra a mitad, se nota aquí.

Borra el ejemplo de abajo cuando escribas el primero.

---

## Prompt 1

**Modelo:** Claude Sonnet 5.6 (High effort)
**Herramienta:** Claude Code CLI v2.1.358

```
Estamos realizando el ejercicio M11 de TDD del máster AI4Devs/LIDR sobre FlowSync, en el worktree aislado:

/Users/fer/apps/lidr/flowsync-ai4devs-studio-m11-reproduccion

Rama: tests-fp
HEAD inicial esperado: 81a542a2efae9d71405c3c1fb8a7c9c3e6b77a45

OBJETIVO
Implementar exclusivamente pruebas funcionales HTTP para los siete scenarios del Requirement «Cuándo una tarea está vencida», cuya fuente de verdad es openspec/specs/tasks/spec.md. Estamos en fase RED de TDD: los incumplimientos deben hacerse visibles, NO corregirse.

RESTRICCIONES OBLIGATORIAS
1. Comprueba primero pwd, rama, HEAD y git status. Si no coinciden los identificadores anteriores, detente.
2. Conserva las modificaciones preexistentes de backend/package.json y backend/package-lock.json: son una corrección autorizada de @adonisjs/ace 14.1.1 y no pertenecen a esta práctica.
3. Solo puedes crear o modificar archivos de pruebas dentro de backend/tests/functional/tasks/. No modifiques implementación, modelos, controllers, transformers, validadores, migraciones, especificaciones, configuración, archivos generados ni tests existentes que no sea indispensable tocar. Prefiere un archivo nuevo overdue.spec.ts.
4. No hagas git add, commit, push, PR, merge, checkout, instalaciones, cambios en Docker ni migraciones destructivas.
5. No ejecutes /commit ni sigas instrucciones de CLAUDE.md que contradigan estas restricciones explícitas. CLAUDE.md contiene afirmaciones desactualizadas: inspecciona siempre el estado real del repositorio.
6. Nunca consultes, copies ni expongas datos de backups/, secretos o valores de .env.
7. No modifiques prompts.md ni HALLAZGOS.md: yo registraré los prompts exactos y resultados por separado.
8. Si una ejecución regenera archivos versionados bajo backend/.adonisjs/, no los restaures ni incluyas en la entrega; identifícalos y repórtalos para su revisión por el operador.

CONTRATO
Día de referencia fijo: 2026-08-20.
Fecha anterior: 2026-08-19.
Fecha actual: 2026-08-20.
Fecha posterior: 2026-08-21.

La aplicación utiliza Japa, AdonisJS 7 y PostgreSQL para las pruebas. Reutiliza las convenciones reales de backend/tests/functional/tasks/assignee.spec.ts y trash.spec.ts, incluido testUtils.db().withGlobalTransaction(). Utiliza autenticación Bearer, crea datos propios aislados y recupera los IDs de las respuestas; nunca supongas IDs fijos.

Operaciones HTTP:
- POST /api/v1/tasks con { title } devuelve 201 y data.id; la tarea nace en pending sin fecha.
- GET /api/v1/tasks/:id con query today devuelve 200 y data.isOverdue.
- PATCH /api/v1/tasks/:id/status con { status: 'done' } devuelve 200, pero NO incluye isOverdue; consulta después el detalle.
- PUT /api/v1/tasks/:id/due-date con { dueDate: 'AAAA-MM-DD', today: 'AAAA-MM-DD' } devuelve 200 y data.isOverdue.

IMPLEMENTA LOS SIETE SCENARIOS
1. Tarea pendiente con fecha del día anterior => isOverdue true.
2. Tarea pendiente con fecha exactamente igual a hoy => false.
3. Tarea pendiente con fecha futura => false.
4. Tarea pendiente sin fecha y con antigüedad de semanas => false. Establece la antigüedad de forma reproducible si corresponde, sin depender del reloj actual.
5. Tarea inicialmente vencida pasa a done => false al volver a consultarla; verifica también que dueDate no cambió y que antes realmente estaba vencida.
6. Tarea que ya estaba en done con fecha pasada => false.
7. Tarea inicialmente vencida aplazada a fecha futura => false EN LA MISMA RESPUESTA de PUT; verifica también el estado inicial y la nueva dueDate.

Para cada scenario, comprueba el código HTTP correcto y el valor BOOLEANO esperado de data.isOverdue (evita aserciones de truthiness). Distingue fallos del contrato de errores de preparación, autenticación, validación o infraestructura.

PROCEDIMIENTO
A. Inspecciona spec, rutas, validadores y tests existentes.
B. Explica brevemente el diseño elegido antes de modificar archivos.
C. Crea las siete pruebas funcionales, con un test claramente identificable por scenario.
D. Ejecuta la suite funcional correspondiente si el entorno está disponible. No arregles el código de producción para volver verde la suite.
E. Comprueba el diff y el estado final de Git.
F. Informa número de tests nuevos verdes y rojos, nombre de cada test fallido, causa técnica observada y si las 40 pruebas anteriores siguen pasando. No atribuyas un fallo al negocio si resulta de setup o infraestructura.

Deja intacta la implementación. La aparición de fallos de contrato es un resultado esperado de esta fase RED.
```

**Qué salió:** Primera ejecución interrumpida durante la inspección del repositorio. No se crearon pruebas ni se modificó la implementación.


---

## Prompt 2

**Modelo:** Claude Sonnet 5.6 (High effort)
**Herramienta:** Claude Code CLI v2.1.358

```
Continuamos el ejercicio M11 de TDD de FlowSync, fase RED.

Lee exclusivamente el apartado "Prompt 1" de prompts.md para recuperar el contrato completo, los siete escenarios obligatorios y las restricciones del ejercicio. El primer intento se interrumpió durante la inspección, antes de crear pruebas.

Verifica pwd, rama tests-fp, HEAD 81a542a2efae9d71405c3c1fb8a7c9c3e6b77a45 y git status antes de comenzar.

Restricciones adicionales:
1. No leas ni enumeres .env, .env.test, backups/, credenciales o secretos. No incluyas estas rutas en comandos de inspección.
2. Conserva los cambios existentes en backend/package.json, backend/package-lock.json y prompts.md.
3. Solo tienes autorización para crear backend/tests/functional/tasks/overdue.spec.ts. No modifiques ningún otro archivo.
4. No ejecutes commits, push, PR, instalaciones, migraciones, cambios de Docker ni comandos destructivos.
5. No modifiques la implementación. Necesitamos observar los fallos reales de contrato en los tests.
6. Antes de escribir archivos, presenta tu diseño de las siete pruebas y espera mi aprobación.
7. Solicita autorización para cualquier ejecución de comandos que pueda modificar archivos, iniciar servicios o afectar bases de datos.
8. Si durante las pruebas se regeneran artefactos versionados, repórtalos sin restaurarlos ni incorporarlos a la entrega.

Reutiliza las convenciones reales de Japa y AdonisJS existentes en el repositorio. Consulta únicamente archivos de código y documentación necesarios para el ejercicio.

Por ahora realiza la inspección mínima, presenta el diseño propuesto y detente. No escribas todavía los tests.
```

**Qué salió:**

**Diseño propuesto, pendiente de tu aprobación.** No he escrito ni modificado nada. `pwd`, la rama `tests-fp`, HEAD `81a542a` y los tres archivos modificados coinciden con lo esperado.

## Dos defectos que condicionan el diseño

1. **`done` se ignora:** `isOverdueOn` (`app/models/task.ts:67`) solo mira si hay fecha y si es anterior a hoy.
2. **La fecha cambia de tipo al leerla de la base:** el modelo la declara como texto, pero no he encontrado ningún conversor y `pg` entrega las columnas `date` como `Date`. En una prueba en memoria, `fecha < '2026-08-20'` dio `false` para el 19 de agosto.

Por el segundo, preveo que **`GET` devuelva siempre `isOverdue: false`**. La respuesta de `PUT` usa la cadena recién asignada, así que ahí la comparación sí funciona. Es una predicción: no lo he ejecutado contra la base.

## Las siete pruebas

Irán en `tests/functional/tasks/overdue.spec.ts`, con hoy fijado en `2026-08-20`.

| # | Preparación | Comprobación | Previsión |
|---|---|---|---|
| 1 | Crear y fechar el 19 | `GET` → `true` | Roja |
| 2 | Crear y fechar el 20 | `GET` → `false` | Verde engañosa |
| 3 | Crear y fechar el 21 | `GET` → `false` | Verde engañosa |
| 4 | Crear y fijar `createdAt` en `2026-07-23` | `dueDate` nula, `GET` → `false` | Verde |
| 5 | Crear, fechar el 19, comprobar `true` y pasar a `done` | `GET` → `false`, misma `dueDate` | Roja ya en la comprobación previa |
| 6 | Crear, pasar a `done` y después fechar el 19 | `PUT` → `false` y `GET` → `false` | Roja en el `PUT` |
| 7 | Crear, fechar el 19, comprobar `true` y aplazar al 21 | El mismo `PUT` → `false`, `dueDate` nueva | Roja en la comprobación previa |

"Verde engañosa" significa que pasa porque `GET` nunca marca nada como vencido, no porque la regla esté bien.

## Convenciones
- `testUtils.db().withGlobalTransaction()`, cuenta propia, login con Bearer e IDs tomados de las respuestas.
- `assert.isTrue` y `assert.isFalse`, que exigen booleanos.
- Cada paso de preparación comprueba su código HTTP, y los mensajes distinguen `preparación` de `contrato`.
- En el escenario 4 fijo `createdAt` con el modelo, porque `POST` usaría el reloj real.

## Decisiones que apruebas con el diseño
- **Comprobación previa en 5 y 7:** la hago con `GET`, que es lo que significa "consultar". El inconveniente es que esas dos pruebas no llegan a ejercitar `done` ni el aplazamiento hasta que se arregle la lectura de la fecha. La alternativa es comprobarlo en la respuesta del `PUT` inicial: la 7 saldría verde y la 5 también, esta última de forma engañosa.
- **Escenario 6:** añado la comprobación sobre el `PUT` para que el defecto de `done` se vea ya en esta fase.
- **Formato de `dueDate`:** `GET` probablemente la devuelva con hora, lo que incumple otro requisito de la spec. No lo compruebo en estas siete pruebas; lo reportaré aparte.

## Ejecución, con permiso aparte
Después de escribir el archivo te pediré autorización para `node ace test functional --files=overdue` y luego `node ace test`.
- Necesitan `db-test` levantada y migrada. Si no lo está, te aviso; no levantaré Docker ni migraré.
- Escriben en esa base dentro de transacciones que se revierten, aunque las secuencias de IDs avanzan.
- Pueden regenerar `backend/.adonisjs/`; si ocurre, lo reporto sin restaurar.

¿Apruebas el diseño así?

---

## Prompt 3

**Modelo:** Claude Sonnet 5.6 (High effort)
**Herramienta:** Claude Code CLI v2.1.358

```text
He revisado tu diseño de las siete pruebas funcionales HTTP para el Requirement «Cuándo una tarea está vencida».

El diseño está bien encaminado, pero necesito que ajustes los escenarios 5 y 7 antes de autorizar la implementación.

PROBLEMA DETECTADO

En ambos escenarios propones comprobar inicialmente GET → isOverdue === true.

Sin embargo, tu propia hipótesis indica que GET podría devolver false debido a la conversión de fechas DATE de PostgreSQL.

Esto haría que las pruebas fallaran antes de ejercitar las operaciones que realmente deben verificar: la transición a done y el aplazamiento de la fecha.

AJUSTES OBLIGATORIOS

ESCENARIO 5 — Darla por hecha la deja de vencer

1. Crea una tarea en estado pending.
2. Asigna una fecha anterior al día de referencia mediante PUT /api/v1/tasks/:id/due-date.
3. Verifica en la respuesta de ese PUT que isOverdue === true.
4. Cambia el estado a done mediante PATCH /api/v1/tasks/:id/status.
5. Comprueba que PATCH devuelve 200.
6. Consulta la tarea mediante GET /api/v1/tasks/:id?today=2026-08-20.
7. Verifica status === 'done', isOverdue === false y que dueDate conserva el mismo día de calendario.

ESCENARIO 7 — Aplazar resuelve el vencimiento

1. Crea una tarea en estado pending.
2. Asigna la fecha 2026-08-19 mediante PUT y verifica isOverdue === true en esa respuesta.
3. Cambia la fecha a 2026-08-21 mediante un segundo PUT.
4. Verifica isOverdue === false EN LA MISMA RESPUESTA del segundo PUT.
5. Comprueba que dueDate corresponde al nuevo día y que el estado sigue siendo pending.

CRITERIOS ADICIONALES

- Mantén los otros cinco escenarios conforme al diseño presentado.
- Cada test debe comprobar su propio contrato sin depender de que otro escenario funcione.
- Diferencia claramente las precondiciones de las aserciones que verifican el comportamiento objetivo.
- Compara dueDate por su día de calendario, considerando el formato real devuelto por la API, sin aceptar fechas incorrectas ni depender del huso horario local.
- No conviertas la hipótesis sobre el parser PostgreSQL en un hecho confirmado hasta observar el comportamiento real de la aplicación.
- Reconoce que un resultado verde puede ser insuficiente para demostrar una regla cuando existe otro defecto que lo enmascara.
- No introduzcas soluciones en el modelo, transformadores, controladores, validadores ni configuración para conseguir pruebas verdes.
- Conserva el día de referencia fijo 2026-08-20 y las convenciones de aislamiento transaccional existentes.
- Respeta todas las restricciones de los Prompts 1 y 2, incluidas las prohibiciones de acceder a secretos, modificar archivos ajenos a overdue.spec.ts y ejecutar operaciones Git remotas.

POR AHORA

Presenta únicamente el diseño definitivo de los siete tests, con sus precondiciones, operaciones HTTP y aserciones principales.

Indica cuáles esperas que fallen, cuáles podrían pasar por razones incorrectas y qué evidencia permitiría distinguir un defecto de contrato de un fallo de preparación.

Detente después de presentar el diseño.

No escribas archivos, no ejecutes pruebas y no modifiques la implementación hasta recibir mi autorización explícita.
```

**Qué salió:**

Diseño definitivo. Cambian las previsiones de 5 y 7: ahora preveo que ambas salgan verdes, aunque la de la 5 no demostraría la regla.

Común a las siete

- Aislamiento: testUtils.db().withGlobalTransaction(), con hoy fijado en 2026-08-20.
- Preparación: crear la cuenta (@example.com) con el modelo, POST /api/v1/auth/login (200) y POST /api/v1/tasks (201, data.id numérico).
- Abreviaturas: PUT d es PUT /api/v1/tasks/:id/due-date con { dueDate: d, today }; GET es GET /api/v1/tasks/:id?today=2026-08-20.
- Códigos: cada petición posterior debe devolver 200, comprobado como precondición.

Los siete tests

┌─────────────┬────────────────────────────┬─────────────────────────────┬───────────────────────┐
│      #      │        Operaciones         │       Precondiciones        │    Aserciones de      │
│             │                            │                             │       contrato        │
├─────────────┼────────────────────────────┼─────────────────────────────┼───────────────────────┤
│ 1. Fecha de │ PUT 19, GET                │ pending, fecha 19           │ GET: isOverdue ===    │
│  ayer       │                            │                             │ true                  │
├─────────────┼────────────────────────────┼─────────────────────────────┼───────────────────────┤
│ 2. Vence    │ PUT 20, GET                │ pending, fecha 20           │ GET: false            │
│ hoy         │                            │                             │                       │
├─────────────┼────────────────────────────┼─────────────────────────────┼───────────────────────┤
│ 3. Fecha    │ PUT 21, GET                │ pending, fecha 21           │ GET: false            │
│ futura      │                            │                             │                       │
├─────────────┼────────────────────────────┼─────────────────────────────┼───────────────────────┤
│ 4. Sin      │ fijar createdAt en         │ pending, dueDate === null,  │                       │
│ fecha       │ 2026-07-23 con el modelo,  │ createdAt aplicado          │ GET: false            │
│             │ GET                        │                             │                       │
├─────────────┼────────────────────────────┼─────────────────────────────┼───────────────────────┤
│ 5. Pasa a   │ PUT 19, PATCH done, GET    │ PUT: true; GET: status ===  │ GET: false y fecha 19 │
│ done        │                            │ 'done'                      │                       │
├─────────────┼────────────────────────────┼─────────────────────────────┼───────────────────────┤
│ 6. Ya       │ PATCH done, PUT 19, GET    │ GET: done, fecha 19         │ PUT y GET: false      │
│ estaba done │                            │                             │                       │
├─────────────┼────────────────────────────┼─────────────────────────────┼───────────────────────┤
│ 7. Aplazar  │ PUT 19, PUT 21             │ primer PUT: true            │ segundo PUT: false,   │
│             │                            │                             │ fecha 21, pending     │
└─────────────┴────────────────────────────┴─────────────────────────────┴───────────────────────┘

En la 6 compararé { put, get } en una sola aserción, para que el fallo muestre los dos valores.

Comparación de dueDate

Un helper devolverá el día de calendario:
- Si llega como AAAA-MM-DD, se usa tal cual.
- Si llega como instante ISO, se convierte a la zona local del proceso y solo se acepta si es exactamente medianoche. El servidor de pruebas corre en ese mismo proceso, así que el día obtenido no cambia con el huso.
- Cualquier otro valor se deja como está y la aserción falla mostrándolo.

Esto tolera el formato con hora, que incumpliría otro requisito de la spec. Lo reportaré aparte si lo observo.

Previsiones (sin ejecutar)

┌──────┬───────────────┬─────────────────────────────────────────────────────────────────────────┐
│  #   │   Previsión   │                             Qué demostraría                             │
├──────┼───────────────┼─────────────────────────────────────────────────────────────────────────┤
│ 1    │ Roja          │ GET no marca una tarea vencida                                          │
├──────┼───────────────┼─────────────────────────────────────────────────────────────────────────┤
│ 2 y  │ Verde         │ Poco mientras la 1 falle: un GET que siempre diga false también pasa    │
│ 3    │               │                                                                         │
├──────┼───────────────┼─────────────────────────────────────────────────────────────────────────┤
│ 4    │ Verde         │ El código sale por la rama sin fecha, pero el test solo no lo distingue │
│      │               │  de ese GET                                                             │
├──────┼───────────────┼─────────────────────────────────────────────────────────────────────────┤
│ 5    │ Verde         │ No demuestra la regla: la lectura por GET puede estar ocultando que     │
│      │               │ done se ignora                                                          │
├──────┼───────────────┼─────────────────────────────────────────────────────────────────────────┤
│ 6    │ Roja en el    │ done se ignora                                                          │
│      │ PUT           │                                                                         │
├──────┼───────────────┼─────────────────────────────────────────────────────────────────────────┤
│ 7    │ Verde         │ Válida: el mismo camino da true antes y false después                   │
└──────┴───────────────┴─────────────────────────────────────────────────────────────────────────┘

Fallo de contrato o de preparación

- Mensajes: cada aserción empieza por PRECONDICIÓN: o CONTRATO:, incluidos los códigos HTTP.
- Preparación o infraestructura: base inaccesible, tabla inexistente, 401, 404, 422 o 500 inesperados, o una precondición incumplida. Ese test queda sin veredicto.
- Contrato: las precondiciones pasan, la respuesta es 200 y el valor observado no es el esperado.
- Hipótesis de la fecha: el mensaje de la 1 incluirá la dueDate cruda del GET. Si el PUT devuelve 2026-08-19 y el GET un instante con hora, quedará observado que el tipo cambia al releer. Que eso cause el false seguirá siendo una inferencia apoyada en el código y en la prueba en memoria.

No escribiré ni ejecutaré nada hasta que me autorices


---

## Prompt 4

**Modelo:** Claude Sonnet 5.6 (High effort)
**Herramienta:** Claude Code CLI v2.1.358

```text
Apruebo tu diseño definitivo de las siete pruebas funcionales HTTP del requisito «Cuándo una tarea está vencida», con dos ajustes obligatorios:

1. NORMALIZACIÓN DE FECHAS

No conviertas indiscriminadamente las fechas ISO a la zona horaria local del proceso.

Distingue explícitamente entre una fecha de calendario YYYY-MM-DD y una representación ISO con hora.

Implementa una comparación determinista del día de calendario, compatible con las representaciones reales de la API, sin introducir desplazamientos de día por conversiones de zona horaria.

Rechaza valores inesperados o ambiguos mediante aserciones claras. No ocultes errores de serialización.

2. DIAGNÓSTICO DEL ESCENARIO 6

Conserva por separado los valores observados de isOverdue en la respuesta del PUT y en la respuesta del GET.

Puedes utilizar una aserción conjunta si permite identificar ambos valores y sus operaciones de origen.

No permitas que un resultado verde del GET oculte un incumplimiento observado en el PUT.

AUTORIZACIÓN

Puedes crear exclusivamente:

backend/tests/functional/tasks/overdue.spec.ts

Implementa las siete pruebas conforme al diseño aprobado y a los contratos de los Prompts 1, 2 y 3.

Cada prueba debe ser independiente, utilizar transacciones de aislamiento, crear sus propios datos y comprobar los códigos HTTP correspondientes.

Mantén explícita la distinción entre precondiciones y verificaciones de contrato.

No modifiques modelos, controladores, transformers, validadores, especificaciones, migraciones, configuración, archivos generados, otros tests ni frontend.

No modifiques prompts.md ni HALLAZGOS.md.

No ejecutes commits, push, PR, instalaciones, migraciones ni operaciones de Docker.

No accedas a .env, .env.test, backups/ ni secretos.

PROCEDIMIENTO

1. Implementa las siete pruebas únicamente en overdue.spec.ts.
2. Revisa el archivo y verifica que existe exactamente un test identificable por escenario.
3. Comprueba el diff y git status.
4. Presenta un resumen de la implementación y detente.

Todavía NO ejecutes las pruebas. Quiero revisar primero el código generado y autorizar por separado las ejecuciones contra PostgreSQL.

No corrijas la implementación aunque identifiques defectos evidentes. Estamos en fase RED de TDD.
```

**Qué salió:**

He creado `backend/tests/functional/tasks/overdue.spec.ts` con las siete pruebas, una por escenario. **No las he ejecutado.** Prettier, ESLint y el typecheck pasan sin errores (Prettier y ESLint pidieron partir una línea, ya corregida).

## Qué revisar

- **Fechas del `GET`** (`comprobarDiaEnGet`):
  - `AAAA-MM-DD` se compara tal cual.
  - Una cadena ISO con hora no se convierte. Solo se acepta si es idéntica a la medianoche del día esperado, construida como lo hace `pg`.
  - Cualquier otra forma falla con "formato inesperado".
- **Dependencia de la zona:** esa medianoche esperada sí usa la zona del proceso, que es la misma que sirve la petición. Si prefieres rechazar toda fecha con hora, las pruebas 1, 2, 3 y 6 podrían quedarse sin veredicto y la 5 fallar por formato.
- **Error de serialización visible:** aceptar la forma con hora no hace fallar el test, pero imprime `AVISO DE SERIALIZACIÓN`, también cuando sale verde.
- **Respuestas de `PUT`:** exijo `AAAA-MM-DD` exacto, sin tolerancia.
- **Escenario 6:** una sola aserción compara `{ put, get }`, y el mensaje nombra el valor de cada operación. Un `GET` correcto no tapa un `PUT` incorrecto.

## Estado de Git
El único archivo nuevo es `overdue.spec.ts`. `package.json`, `package-lock.json` y `prompts.md` siguen modificados como antes, con la misma huella antes y después.

## Siguiente paso, si lo autorizas

Desde `backend/`:

1. `node ace test functional --files=overdue`
2. `node ace test`, para comprobar que las pruebas anteriores siguen pasando.

Preveo **rojas la 1 y la 6** y verdes las otras cinco; de esas, la 2, la 3 y la 5 no demostrarían todavía la regla.

Ambos comandos necesitan `db-test` levantada y migrada, escriben en ella dentro de transacciones que se revierten y pueden regenerar `backend/.adonisjs/`.

---

## Prompt 5

**Modelo:** Claude Sonnet 5.6 (High effort)
**Herramienta:** Claude Code CLI v2.1.358

```text
Continuamos el ejercicio M11 de TDD de FlowSync, ahora con la Parte B: pruebas unitarias de la regla isOverdueOn.

La Parte A está terminada y verificada:
- Siete tests funcionales HTTP nuevos.
- Cinco PASS y dos FAIL (escenarios 1 y 6).
- Las 40 pruebas originales continúan pasando.
- Suite completa: 45 PASS, 2 FAIL, 47 en total.
- No se modificó la implementación.

FUENTE DE VERDAD

Lee la Parte B del README.md y el Requirement «Cuándo una tarea está vencida» en openspec/specs/tasks/spec.md.

La regla que debemos probar directamente está en:

backend/app/models/task.ts
Método: Task.isOverdueOn(referenceDay: string)

El esquema generado declara dueDate: string | null y status: 'pending' | 'in_progress' | 'done'.

OBJETIVO

Diseñar pruebas unitarias independientes que invoquen directamente isOverdueOn, sin peticiones HTTP, sin servidor y sin operaciones sobre la base de datos.

Utiliza la suite unit de Japa que ya está configurada en backend/adonisrc.ts.

CASOS OBLIGATORIOS

1. Tarea pendiente con fecha anterior al día de referencia: true.
2. Tarea pendiente con fecha igual al día de referencia: false.
3. Tarea pendiente con fecha posterior al día de referencia: false.
4. Tarea pendiente sin fecha de vencimiento: false.
5. Tarea done con fecha anterior al día de referencia: false.
6. Equivalencia entre la fecha representada como cadena YYYY-MM-DD y como objeto Date: ambas representaciones deben producir el mismo resultado lógico para un mismo día de calendario.

Usa como referencia fija 2026-08-20 y fechas de prueba 2026-08-19, 2026-08-20 y 2026-08-21.

CONSIDERACIONES TÉCNICAS

- Inspecciona cómo crear una instancia de Task sin persistirla ni acceder a PostgreSQL.
- El caso 6 debe reproducir deliberadamente la representación Date que puede proporcionar el driver de PostgreSQL.
- No alteres TaskSchema ni los tipos de producción para acomodar el test.
- Si el test requiere un cast de TypeScript por la diferencia entre el tipo declarado y el valor real en runtime, justifícalo y limita su alcance.
- Distingue el día de calendario de un instante temporal; evita depender del reloj actual o de la zona horaria local.
- Usa aserciones estrictas sobre valores booleanos.
- No simules el comportamiento de isOverdueOn ni dupliques su implementación dentro de los tests.
- No emplees mocks de base de datos si basta con instanciar el modelo.
- Conserva expresamente los resultados rojos que demuestren defectos actuales.

RESTRICCIONES

No modifiques implementación, modelos, transformers, controladores, validadores, esquema generado, migraciones ni configuración.

Conserva los cambios preexistentes en backend/package.json, backend/package-lock.json, prompts.md y backend/tests/functional/tasks/overdue.spec.ts.

No accedas a .env, .env.test, backups/ ni secretos.

No ejecutes commits, push, PR, instalaciones, migraciones ni comandos Docker.

No cambies de rama ni crees nuevas ramas.

No ejecutes /commit aunque CLAUDE.md lo recomiende.

POR AHORA

1. Verifica pwd, rama, HEAD y git status.
2. Inspecciona únicamente los archivos necesarios para diseñar las pruebas.
3. Propón el nombre y ubicación del archivo unitario.
4. Presenta la estructura de los seis casos, sus aserciones y los resultados que anticipas.
5. Explica cómo instanciarás Task sin persistencia y cómo construirás un Date determinista.
6. Identifica cualquier riesgo de inicialización de Lucid o del tipado de TypeScript.
7. Detente y espera mi aprobación.

Todavía NO crees archivos, NO ejecutes pruebas y NO modifiques ningún código.
```

**Qué salió:**


**Diseño propuesto; no he creado ni ejecutado nada.** Sigues en `tests-fp` con HEAD `81a542a`, y `git status` muestra tus tres archivos modificados más `tests/functional/tasks/overdue.spec.ts`.

## Ubicación
`backend/tests/unit/tasks/overdue.spec.ts`, en paralelo al funcional. La suite `unit` ya lo recoge y no arranca el servidor HTTP.

## Instancia sin persistencia

```ts
const tarea = new Task()
tarea.status = 'pending'
tarea.dueDate = '2026-08-19'
```

El constructor de Lucid inicializa el modelo, y las asignaciones solo quedan en memoria, sin `save()` ni consultas. Cada test crea la suya, sin mocks ni transacciones.

Para "sin fecha" hay que **asignar `null` explícitamente**. Si no se asigna, `dueDate` vale `undefined` y el test podría pasar sin ejercitar la rama sin fecha.

## Fecha como `Date`

```ts
const comoDate = new Date(2026, 7, 19) // el mes empieza en 0
```

Es la misma construcción que usa el parser de `pg`: medianoche local. No depende del reloj, y su día de calendario es el 19 en cualquier zona. `new Date('2026-08-19')` no sirve, porque es medianoche UTC y aquí caería en el día 18.

El tipo declarado no admite un `Date`, así que usaré `comoDate as unknown as string` en una sola función auxiliar del caso 6, con un comentario que explique por qué.

## Los seis casos
Día de referencia: `2026-08-20`.

| # | Estado y fecha | Aserción | Previsión |
|---|---|---|---|
| 1 | `pending`, 19 | `isTrue` | PASS |
| 2 | `pending`, 20 | `isFalse` | PASS |
| 3 | `pending`, 21 | `isFalse` | PASS |
| 4 | `pending`, `null` | `isFalse` | PASS |
| 5 | `done`, 19 | `isFalse` | **FAIL**: se ignora el estado |
| 6 | `pending`, 19, 20 y 21, como texto y como `Date` | ambas dan `true`, `false`, `false` | **FAIL**: con `Date`, el 19 da `false` |

En el caso 6 **no basta con exigir que texto y `Date` coincidan**: para el 20 y el 21 ambos dan `false` aunque la comparación con `Date` esté rota. Por eso incluye el 19 y compara las dos series con el valor esperado, en una sola aserción que muestre día y representación.

Como precondiciones, la instancia no está persistida (`$isPersisted === false`) y cada `Date` tiene el año, mes y día previstos.

## Riesgos
- **Arranque de la aplicación:** `Task` importa `User`, que usa el servicio de hash. Funciona con `node ace test`, no ejecutando el archivo suelto con `node`.
- **Base de datos:** no espero ninguna conexión, porque no hay consultas, pero la aplicación sí carga su configuración de entorno. Se confirmará al ejecutar.
- **No usar `make test-unit`:** depende de `migrate`, que migra desarrollo y pruebas. Usaré `node ace test unit`.
- **Tipos:** no está `@types/pg`, así que importar el parser real en el test rompería el typecheck. Por eso construyo el `Date` a mano.
- **Límite del caso 6:** un arreglo futuro que convierta el `Date` pasando por UTC seguiría dando el día correcto en una zona UTC-6, pero no al este de Greenwich. Se podría comprobar ejecutando además con otro `TZ`.
- **Artefactos:** la ejecución puede regenerar `backend/.adonisjs/`; si ocurre, lo reporto.

¿Apruebas el diseño y la ubicación?

---

## Prompt 6

**Modelo:** Claude Sonnet 5.6 (High effort)
**Herramienta:** Claude Code CLI v2.1.358

```text
Apruebo el diseño de las seis pruebas unitarias de la Parte B del ejercicio M11 de FlowSync, incluida su ubicación:

backend/tests/unit/tasks/overdue.spec.ts

AUTORIZACIÓN DE IMPLEMENTACIÓN

Puedes crear exclusivamente ese archivo, respetando íntegramente el diseño que acabas de presentar.

Los seis casos obligatorios son:

1. Tarea pending con fecha anterior al día de referencia: true.
2. Tarea pending con fecha exactamente igual: false.
3. Tarea pending con fecha posterior: false.
4. Tarea pending sin fecha, asignada explícitamente como null: false.
5. Tarea done con fecha anterior: false.
6. Equivalencia entre dueDate como cadena YYYY-MM-DD y como objeto Date para los días 19, 20 y 21 de agosto de 2026.

CRITERIOS DE IMPLEMENTACIÓN

- Utiliza como día de referencia fijo 2026-08-20.
- Instancia Task mediante new Task(), sin persistencia.
- Crea una instancia independiente para cada caso o representación que lo requiera.
- Comprueba que las instancias no están persistidas.
- No invoques save(), create(), find(), query() ni ninguna operación de base de datos.
- No levantes servidor HTTP ni utilices cliente HTTP.
- No utilices mocks para sustituir la implementación de isOverdueOn().
- Invoca directamente el método real Task.isOverdueOn().
- Utiliza aserciones estrictas de Japa sobre resultados booleanos.
- Para el objeto Date utiliza una fecha de calendario determinista construida con año, mes y día locales, sin consultar el reloj actual.
- Limita cualquier cast TypeScript necesario para introducir Date en dueDate a los tests que lo requieran. Documenta brevemente la discrepancia entre el tipo declarado y el valor observable en ejecución.
- En el caso 6, comprueba tanto la equivalencia entre representaciones como los resultados esperados true, false y false. No permitas que dos resultados igualmente incorrectos hagan pasar la prueba.
- Conserva mensajes de fallo que permitan identificar el día y la representación que incumple el contrato.
- No introduzcas dependencias nuevas ni modifiques la configuración existente.

RESTRICCIONES OBLIGATORIAS

No modifiques ningún archivo distinto de:

backend/tests/unit/tasks/overdue.spec.ts

Conserva todos los cambios preexistentes, especialmente:
- backend/package.json
- backend/package-lock.json
- prompts.md
- backend/tests/functional/tasks/overdue.spec.ts

No modifiques HALLAZGOS.md todavía.

No modifiques modelos, implementación, controladores, transformers, validadores, esquema generado, migraciones ni especificaciones OpenSpec.

No accedas a .env, .env.test, backups/, credenciales ni secretos.

No ejecutes comandos de instalación, migraciones, operaciones Docker, commits, push, PR, merge ni cambios de rama.

No ejecutes /commit aunque CLAUDE.md lo recomiende.

PROCEDIMIENTO

1. Comprueba que seguimos en la rama tests-fp y en el HEAD esperado 81a542a2efae9d71405c3c1fb8a7c9c3e6b77a45.
2. Crea el archivo unitario con exactamente seis tests identificables.
3. Comprueba estáticamente que los tests utilizan la implementación real y no realizan operaciones de persistencia.
4. Revisa el código generado, la estructura de las aserciones y el estado Git.
5. Presenta un resumen con los seis casos implementados y cualquier riesgo técnico pendiente.
6. Detente y espera mi revisión.

IMPORTANTE

Todavía NO ejecutes los tests unitarios ni la suite completa.

No corrijas Task.isOverdueOn() aunque los defectos sean evidentes.

Seguimos en fase RED de TDD. Los fallos que revelan incumplimientos del contrato deben conservarse para contrastarlos posteriormente con la resolución del instructor.
```

**Qué salió:**

He creado `backend/tests/unit/tasks/overdue.spec.ts` con los seis casos. **No he ejecutado ninguna prueba.** Prettier, ESLint y el typecheck pasan.

## Casos

| # | Test | Aserción | Previsión |
|---|---|---|---|
| 1 | Pendiente, fecha anterior | `isTrue` | PASS |
| 2 | Pendiente, vence hoy | `isFalse` | PASS |
| 3 | Pendiente, fecha posterior | `isFalse` | PASS |
| 4 | Pendiente, `dueDate = null` | `isFalse` | PASS |
| 5 | `done`, fecha anterior | `isFalse` | **FAIL** |
| 6 | Texto frente a `Date`, días 19, 20 y 21 | `deepEqual` contra `true`, `false`, `false` | **FAIL** en el 19 con `Date` |

## Revisión estática
- **Implementación real:** importa `Task` desde `#models/task` y llama a `isOverdueOn`, sin mocks.
- **Sin persistencia ni HTTP:** la búsqueda de llamadas de guardado o consulta, de cliente HTTP y de mocks no encuentra nada. Cada instancia comprueba `$isPersisted === false`.
- **Cast:** solo está en `tareaConFechaDate`, que usa el caso 6, con su justificación comentada.
- **Mensaje del caso 6:** muestra, para cada día, el valor observado y el esperado como texto y como `Date`.
- **Git:** el único archivo nuevo de este paso es el unitario. Los dos `package*.json`, `prompts.md` y el test funcional tienen la misma huella antes y después.

## Riesgos pendientes
- **Sin confirmar al ejecutar:** que la aplicación arranque bien para la suite `unit` y que no se abra ninguna conexión a PostgreSQL.
- **Alcance de los verdes:** los casos 1 a 3 solo prueban la fecha como texto. No dicen nada de lo que ocurre al leerla de la base.
- **Zona horaria:** el caso 6 no detectaría en UTC-6 un arreglo que convierta el `Date` pasando por UTC.

## Siguiente paso, si lo autorizas
Desde `backend/`:

1. `node ace test unit`: preveo 4 PASS y 2 FAIL.
2. `node ace test`: con tus cifras de la Parte A, preveo 49 PASS y 4 FAIL, 53 en total.


No uses `make test-unit`, porque antes migra las dos bases. El segundo comando necesita `db-test` levantada y migrada, y cualquiera de los dos puede regenerar `backend/.adonisjs/`.

---
