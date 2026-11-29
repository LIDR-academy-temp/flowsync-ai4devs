# Hallazgos

Aquí van **las tres líneas** del ejercicio, una por cada punto de abajo. Es lo único que hay que
traer hecho: un cambio de motor a medias con estas tres líneas escritas vale más que lo contrario,
porque lo que se discute en el directo es dónde te chocaste.

Escribe **una sola línea por punto**, con tus palabras y con lo que mediste, no con lo que suponías.

## 1. Las filas que cambian y la rama

Cuántas filas cambian de valor en tu cambio de esquema, medido con una consulta, y en qué rama del
árbol de reversibilidad cae. Si tu migración no toca datos, dilo tal cual: también es una respuesta.

-

## 2. Lo que la batería de pruebas no podía ver

Una cosa que la batería de pruebas no podía ver. Si no encontraste ninguna, escribe qué buscaste y dónde.

-

## 3. Tu duda

De qué dudaste, o qué no pudiste comprobar.

-

---

## Hallazgos de la sesión de tests de vencimiento

### 1. Cuántos casos nuevos fallaron y cuántos de los existentes siguieron en verde

Suite funcional (`tests/functional/tasks/overdue.spec.ts`): fallaron **4 de 7**.
Suite unitaria (`tests/unit/task_is_overdue_on.spec.ts`): fallaron **2 de 6**.
Los mismos 3 que pasaron en verde en la suite funcional pasaron también en verde en la suite de tests unitarios.

Evidencia:

```
functional / Tasks | vencimiento (tests/functional/tasks/overdue.spec.ts)
  ✖ una tarea no hecha con fecha del día anterior llega vencida (138.27ms)
  ✔ vencer hoy todavía no es estar vencida (100.7ms)
  ✔ una tarea con fecha futura no llega vencida (102.34ms)
  ✔ sin fecha no se vence nunca, por antigua que sea la tarea (103.62ms)
  ✖ darla por hecha la deja de vencer y conserva su fecha (101.73ms)
  ✖ una tarea hecha con la fecha pasada no llega vencida (117.51ms)
  ✖ aplazar resuelve el vencimiento en la misma respuesta del cambio (98.17ms)

unit / Task.isOverdueOn (tests/unit/task_is_overdue_on.spec.ts)
  ✔ fecha anterior al día de referencia y sin hacer: vencida (1.7ms)
  ✔ fecha exactamente igual al día de referencia: no vencida (0.24ms)
  ✔ fecha posterior al día de referencia: no vencida (0.2ms)
  ✔ sin fecha: no vencida (0.18ms)
  ✖ tarea ya hecha con la fecha pasada: no vencida (0.8ms)
  ✖ da lo mismo con la fecha como texto o como objeto Date (0.43ms)
```

### 2. Qué caso pasó y por qué

En la suite funcional pasaron los tres casos que esperan `isOverdue: false` (vence hoy, fecha futura, sin fecha) y fallaron todos los que esperan `true` con la tarea leída de la base. Esos tres no pasan porque la regla funcione: pasan porque el sistema devuelve **siempre** `false`, y eso coincide con lo que esperaban.

La causa: la columna `due_date` es de tipo `date` y, al leerla de la base, el driver `pg` la entrega como objeto `Date`, no como texto. `isOverdueOn` compara `dueDate < referenceDay` como texto, y un `Date` comparado con un texto da siempre `false`. Se ve en la salida: `expected '2026-08-01T00:00:00.000Z' to equal '2026-08-01'`. `toCalendarDay` no es el origen: convierte a texto `AAAA-MM-DD` lo que entra por la petición; el `Date` aparece al leer de la base.

En la suite unitaria, «fecha anterior y sin hacer» pasa porque la fecha se pone a mano como texto y la comparación de textos ISO funciona. El caso extra (la misma fecha como `Date`) reproduce el fallo de la funcional sin base de datos.

Hay además un segundo fallo, independiente de las fechas: `isOverdueOn` nunca mira `status`, así que una tarea `done` con la fecha pasada sale vencida (falla en la unitaria). En la funcional queda tapado: el test se cae antes por el formato de `dueDate`, y aunque llegara a mirar `isOverdue`, el `false` permanente lo haría pasar.

### 3. De qué dudé o qué no pude comprobar

Dudé de cómo se realizan las conversiones y comparaciones en el lenguaje (no es mi lenguaje principal). Tuve que leer el código para entender qué estaba pasando y cuál podría ser la solución.
