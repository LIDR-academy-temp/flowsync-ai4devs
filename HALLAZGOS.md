# Hallazgos

Aquí van **las tres líneas** del ejercicio, una por cada punto de abajo. Es lo único que hay que
traer hecho: un cambio de motor a medias con estas tres líneas escritas vale más que lo contrario,
porque lo que se discute en el directo es dónde te chocaste.

Escribe **una sola línea por punto**, con tus palabras y con lo que mediste, no con lo que suponías.

## 1. Las filas que cambian y la rama

Cuántas filas cambian de valor en tu cambio de esquema, medido con una consulta, y en qué rama del
árbol de reversibilidad cae. Si tu migración no toca datos, dilo tal cual: también es una respuesta.

- 0 filas cambian de valor: `SELECT COUNT(*) FROM tasks` dio 0 en desarrollo y 0 en pruebas, y no se transfirió ningún registro desde SQLite (las cuatro migraciones, sin tocar, recrearon el esquema en bases nuevas), así que fue una migración estructural sin transformación de datos; en este estado la considero reversible volviendo a la configuración anterior, aunque no lo he ensayado, y con datos ya escritos en PostgreSQL volver exigiría trasladarlos y no puedo afirmar que fuera inocuo.

## 2. Lo que la batería de pruebas no podía ver

Una cosa que la batería de pruebas no podía ver. Si no encontraste ninguna, escribe qué buscaste y dónde.

- La batería (23/23 tanto en SQLite como en PostgreSQL, con `typecheck` en verde) no podía ver que una tarea vencida deja de marcarse como tal al leerla de PostgreSQL: en `db-test`, una tarea `pending` con vencimiento `2026-08-19`, guardada y recuperada con Lucid, trae `dueDate` como objeto `Date` (`2026-08-19T00:00:00.000Z`, proceso en UTC) aunque `schema.ts` declara `string | null`, y `isOverdueOn('2026-08-20')` devolvió `false` donde la regla exige `true` (antes de releerla, con la cadena en memoria, daba `true`), así que el comentario «se compara texto contra texto» ya no es verdad y ninguna prueba de la batería fija una fecha de vencimiento.

## 3. Tu duda

De qué dudaste, o qué no pudiste comprobar.

- Dudo de lo que devuelve hoy la API, que no he medido: por el código, `GET /tasks/:id` toma la fecha leída de la base y `PUT /tasks/:id/due-date` le asigna texto antes de responder, así que podrían contradecirse sobre si la misma tarea está vencida; tampoco he comprobado en qué formato sale `dueDate` en la respuesta ni qué ocurre con el proceso en una zona horaria distinta de UTC.
