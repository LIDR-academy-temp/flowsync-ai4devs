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

**Modelo:** Sonnet 5.6
**Esfuerzo:** High
**Herramienta:** Claude Code 2.1.358

```
Estamos realizando el Módulo 10 del máster AI4Devs/LIDR, ejercicio «FlowSync: cambia el motor y averigua qué se ha perdido», en la Mac Studio destinada a la reproducción fiel de la práctica docente.

**Entorno verificado:**
- Worktree: `/Users/fer/apps/lidr/flowsync-ai4devs-studio-m10-reproduccion`.
- Rama: `motor-fp`, creada desde `upstream/s10/start`.
- Commit base: `e0f8e50376283423946e8a45f2d834adf2d7c1b4`.
- Node 24.22.0.
- Docker Desktop funcionando; puertos 54410 y 54411 libres.
- SQLite preparada mediante las cuatro migraciones históricas.
- Línea base previa al cambio: **23 pruebas aprobadas de 23**, `npm test` con código de salida 0.
- `backend/database/schema.ts` coincide con la versión inicial.
- Existe una modificación previa en `backend/package.json`: `allowScripts` para `better-sqlite3@12.11.1`. Respétala y no la sobrescribas.

**Objetivo:**

Preparar la migración de FlowSync desde SQLite hacia PostgreSQL 17, utilizando Docker y dos bases de datos independientes, sin modificar las migraciones históricas.

### 1. Reglas obligatorias

1. Lee primero `CLAUDE.md`, la configuración actual de la base de datos, los archivos de entorno, el Makefile, las cuatro migraciones, el esquema generado, la configuración de pruebas y las plantillas `HALLAZGOS.md` y `prompts.md`.
2. Confirma directorio, rama, HEAD y estado Git antes de modificar archivos.
3. Trabaja exclusivamente en `motor-fp`. No crees otra rama.
4. **No modifiques, reescribas ni sustituyas ninguna de las cuatro migraciones históricas.**
5. No edites manualmente `backend/database/schema.ts`: es generado.
6. No modifiques reglas de negocio, validadores, controladores ni lógica de vencimiento para anticipar resultados de la migración.
7. Conserva los hooks de seguridad y respeta sus bloqueos.
8. No ejecutes commits, `git add`, pushes, PR, merges, operaciones destructivas ni cambios de remotos.
9. No instales dependencias, ejecutes migraciones, levantes contenedores ni alteres bases de datos sin una autorización posterior explícita.
10. No accedas a secretos ni imprimas valores de `.env`.
11. Distingue siempre hechos verificados, hipótesis y decisiones pendientes.

### 2. Requisitos de PostgreSQL

Prepara los cambios de código y configuración necesarios para cumplir estas condiciones:

- Archivo raíz `compose.yaml`, sin atributo obsoleto `version`.
- Dos servicios llamados exactamente `db` y `db-test`.
- Imagen `pgvector/pgvector:pg17` para ambos.
- Puertos del host: `54410` para desarrollo y `54411` para pruebas.
- Persistencia para desarrollo.
- Base de pruebas efímera, sin volumen persistente.
- Healthchecks y mecanismos adecuados para esperar disponibilidad.
- Conexión PostgreSQL con configuración de entorno validada por AdonisJS.
- Pruebas conectadas exclusivamente a `db-test`, mediante la configuración de test que carga el framework.
- Objetivos Make para gestionar las bases, ejecutar migraciones de desarrollo y pruebas por separado y ejecutar la batería de pruebas.
- Preservación de las migraciones y de la semántica funcional existente.

La solución debe ser proporcional al ejercicio docente: mantenible, explícita y sin introducir infraestructura innecesaria.

### 3. Generación de esquema y fechas

Inspecciona especialmente:

- `backend/database/schema.ts`.
- `backend/database/schema_rules.ts`.
- `backend/app/models/task.ts`.
- La migración que incorpora `due_date`.

La línea base contiene `dueDate: string | null` y una comparación de fechas mediante `<`.

No presupongas que el driver PostgreSQL devolverá el mismo tipo en ejecución. Tampoco afirmes un defecto sin evidencia.

Conserva el esquema original para comparar después los cambios generados por PostgreSQL.

### 4. Registro documental obligatorio

Antes de iniciar las modificaciones del proyecto, registra este mensaje como **Prompt 1** en `prompts.md`, sustituyendo el ejemplo de la plantilla.

Indica:

- Herramienta: Claude Code 2.1.358.
- Modelo: Sonnet 5.6.
- Esfuerzo: High.
- El contenido íntegro y literal de este prompt, sin resumirlo ni reformularlo.

Si no puedes recuperar el mensaje exactamente para documentarlo, informa de ello y no inventes su contenido.

No rellenes todavía `HALLAZGOS.md` con conclusiones que no se hayan medido.

### 5. Forma de trabajo

Primero inspecciona los archivos reales y determina qué cambios son necesarios.

Después implementa únicamente las modificaciones de archivos que puedan prepararse sin instalaciones, migraciones ni operaciones sobre contenedores.

Al terminar:

1. Muestra los archivos modificados y explica cada cambio.
2. Presenta `git status` y `git diff --stat`.
3. Identifica las dependencias que haría falta instalar.
4. Indica los comandos de ejecución y verificación propuestos, pero no los ejecutes todavía si alteran dependencias, contenedores o bases de datos.
5. Señala los riesgos técnicos pendientes de comprobar.
6. Detente y solicita autorización para la siguiente fase.

No declares terminada la migración ni afirmes que PostgreSQL supera las 23 pruebas hasta que exista evidencia de ejecución.
```

## Prompt 2

**Modelo:** Sonnet 5.6
**Esfuerzo:** High
**Herramienta:** Claude Code 2.1.358

```
He revisado independientemente el diff del Prompt 1. La estructura principal se acepta provisionalmente, pero debemos resolver dos riesgos antes de autorizar instalaciones, migraciones o arranque de contenedores.

Continúa en la misma rama `motor-fp`, sin crear otra y preservando todos los cambios existentes.

**1. Corregir `make clean`**

El cambio que introduce `docker compose down -v` dentro de `make clean` es potencialmente destructivo, porque elimina el volumen persistente `db-data`.

Retira esa operación de `make clean`. Mantén la capacidad de limpiar dependencias locales sin destruir datos PostgreSQL.

No crees ahora un comando alternativo para borrar volúmenes; no es necesario para el ejercicio.

**2. Garantizar aislamiento efectivo de pruebas**

La configuración `.env.test` apunta a `db-test`, pero detectaste que las variables `DB_*` exportadas pueden prevalecer sobre ella.

Tu solución actual protege `make test`, pero necesitamos evitar que `npm test` ejecutado directamente contra una configuración incorrecta escriba sobre la base de desarrollo.

Inspecciona el mecanismo apropiado de AdonisJS/Lucid para incorporar una comprobación mínima, fiable y proporcional que:

- Verifique el destino efectivo de conexión en modo test.
- Impida ejecutar pruebas si apuntan a la base de desarrollo.
- F falle de forma explícita y comprensible antes de que una prueba realice operaciones sobre esa base.
- No dependa únicamente de comprobar `NODE_ENV`.
- No introduzca un sistema complejo ni altere innecesariamente las pruebas existentes.

Si no puedes garantizar ese comportamiento sin instalar dependencias o realizar operaciones sobre bases de datos, deja preparada la solución verificable y explícame qué falta comprobar.

**3. Preservación de las restricciones**

No modifiques las cuatro migraciones históricas, `database/schema.ts`, reglas de negocio ni el cálculo de vencimiento.

No abras el respaldo de producción ni archivos con datos personales.

No instales paquetes, no arranques contenedores, no ejecutes migraciones, no modifiques bases existentes y no realices commits, pushes ni PR.

Respeta los hooks de seguridad.

**4. Trazabilidad**

Agrega este mensaje íntegro y literal como Prompt 2 en `prompts.md`, indicando:

- Herramienta: Claude Code 2.1.358.
- Modelo: Sonnet 5.6.
- Esfuerzo: High.

Preserva el Prompt 1 y su contenido original. No reconstruyas ni inventes mensajes.

**5. Comprobaciones permitidas**

Puedes realizar verificaciones estáticas y de solo lectura, incluido `git diff --check`, inspección de código y validaciones que no alteren bases de datos, contenedores ni dependencias.

Al finalizar, informa:

1. Qué archivos cambiaste.
2. Cómo eliminaste el riesgo de `make clean`.
3. Cómo se garantiza el aislamiento de pruebas.
4. Qué comprobaciones ejecutaste realmente y cuáles quedaron pendientes.
5. `git status`, `git diff --stat` y cualquier riesgo residual.

Detente antes de iniciar la fase de ejecución PostgreSQL.
```

## Prompt 3

**Modelo:** Sonnet 5.6
**Esfuerzo:** High
**Herramienta:** Claude Code 2.1.358

```
Continuamos el ejercicio complementario del Módulo 10 de AI4Devs/LIDR, en la rama `motor-fp`.

La implementación PostgreSQL ya fue ejecutada y comprobada desde la terminal. Quiero cerrar los entregables académicos sin ampliar el alcance.

**Evidencia verificada:**

1. PostgreSQL 17 funciona en `db` y `db-test`, con los puertos 54410 y 54411.
2. Las cuatro migraciones históricas se ejecutaron correctamente en ambas bases y permanecen intactas.
3. La batería del backend aprobó 23/23 pruebas tanto en SQLite como en PostgreSQL.
4. `npm run typecheck` terminó con código 0.
5. `backend/database/schema.ts` no presenta diferencias respecto al commit docente `e0f8e50`.
6. Las consultas `SELECT COUNT(*) FROM tasks` devolvieron 0 en desarrollo y 0 en pruebas.
7. No se transfirieron registros desde la base SQLite original a PostgreSQL: se recreó el esquema en bases nuevas.
8. Una consulta con el driver `pg` devolvió `DATE '2026-08-19'` como objeto JavaScript `Date`.
9. Al comparar ese objeto con `'2026-08-20'` mediante `<`, obtuvimos `false`, mientras que la comparación entre las dos cadenas ISO produjo `true`.
10. `Task.isOverdueOn()` utiliza precisamente `this.dueDate < referenceDay`; las 23 pruebas existentes no cubren esa condición.
11. Intentamos importar directamente el modelo sin inicializar AdonisJS, pero falló antes de ejecutar el método. No debemos presentar esa ejecución como prueba de integración satisfactoria.

**Tareas:**

- Actualiza exclusivamente `HALLAZGOS.md` y `prompts.md`.
- En `HALLAZGOS.md`, conserva los tres apartados del instructor y escribe exactamente una línea de hallazgo por apartado.
- En el primero, explica que se midieron cero filas en `tasks`, que no hubo transformación de datos y que se trató de una migración estructural; clasifica prudentemente su reversibilidad sin afirmar que una reversión con datos sería necesariamente inocua.
- En el segundo, describe la incompatibilidad `Date` frente a `string` y la comparación de vencimiento que las 23 pruebas no cubren, distinguiendo evidencia directa de integración pendiente.
- En el tercero, registra la duda real sobre el comportamiento completo del modelo al recuperar una tarea persistida mediante Lucid.
- Agrega este mensaje íntegro y literal como Prompt 3, indicando Claude Code 2.1.358, Sonnet 5.6 y esfuerzo High.
- Conserva íntegros los prompts 1 y 2.
- No inventes mediciones ni resultados.
- No modifiques código, migraciones, esquema generado, Docker, bases de datos ni dependencias.
- No ejecutes commits, `git add`, pushes, PR ni merges.

Al terminar, muestra el contenido final de `HALLAZGOS.md`, la estructura del registro de prompts, `git status` y `git diff --check`.

Detente para mi revisión final.
```

## Prompt 4

**Modelo:** Sonnet 5.6
**Esfuerzo:** High
**Herramienta:** Claude Code 2.1.358

```
Continuamos el ejercicio complementario M10 de AI4Devs/LIDR en `motor-fp`.

La implementación y los tres hallazgos están documentados. Antes de cerrar, falta una única evidencia solicitada por el instructor: comprobar el comportamiento real del vencimiento de una tarea persistida y recuperada desde PostgreSQL mediante Lucid.

Realiza una comprobación de integración mínima y controlada, siguiendo estas condiciones:

1. Confirma directorio, rama, HEAD y estado Git.
2. Utiliza exclusivamente `db-test`, puerto 54411 y base `flowsync_test`.
3. Respeta `database_guard.ts` y los mecanismos existentes de aislamiento transaccional.
4. Crea una tarea de prueba con vencimiento `2026-08-19`, estado `pending` y una cuenta de prueba válida, utilizando los modelos y relaciones existentes.
5. Recupera la tarea desde PostgreSQL mediante Lucid; no uses únicamente un objeto instanciado manualmente.
6. Comprueba el tipo real de `dueDate`, su valor y el resultado de `isOverdueOn('2026-08-20')`.
7. Compara el resultado observado con la regla documentada: una tarea pendiente cuya fecha es anterior al día de referencia debe estar vencida.
8. No modifiques código de producción, migraciones históricas, `schema.ts`, configuración PostgreSQL ni lógica de vencimiento.
9. Evita dejar un archivo de prueba permanente: si necesitas uno temporal, retíralo después de ejecutarlo y verifica que la transacción revierta los datos.
10. Si la ejecución falla por infraestructura o inicialización, distingue ese fallo de una regresión funcional y no inventes conclusiones.

Registra este mensaje literal como Prompt 4 en `prompts.md`, preservando los tres anteriores. Herramienta: Claude Code 2.1.358. Modelo: Sonnet 5.6. Esfuerzo: High.

Si la prueba demuestra el comportamiento de vencimiento, actualiza únicamente las líneas 2 y 3 de `HALLAZGOS.md` para sustituir la incertidumbre anterior por el resultado medido y una duda real que permanezca abierta. Mantén exactamente una línea por apartado.

No hagas commits, pushes, PR, merges ni modificaciones destructivas.

Entrega el resultado concreto de la comprobación, el estado de las bases, `git status` y `git diff --check`. Detente después.
```
