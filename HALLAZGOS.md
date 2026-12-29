# Hallazgos

Aquí van **las tres líneas** del ejercicio, una por cada punto de abajo. Es lo único que hay que
traer hecho: una Parte A a medias con estas tres líneas escritas vale más que lo contrario, porque
lo que se discute en el directo es dónde te chocaste.

Escribe **una sola línea por punto**, con tus palabras y con lo que mediste, no con lo que suponías.

## 1. Cuántas trazas y dónde se fue el tiempo

- Aparecieron 36 trazas (31 a /api/v1/tasks). La más lenta fue POST /api/v1/auth/login, con 2,13 s: las consultas a la base de datos (select users, 44,9 ms; insert auth_access_tokens, 20,2 ms) suman solo ~65 ms, así que ~2,06 s se fueron en la propia petición.

## 2. Qué cambiaste para que llegaran

- Las trazas llegaron a la primera.

## 3. Tu presupuesto de error

- Presupuesto: 200 peticiones malas en 28 días (supuesto de 20.000). En mi prueba, 2 de 31 peticiones a /tasks superaron los 500 ms (633 y 585 ms), ambas en el arranque en frío: SLI = 93,5 %, por debajo del 99 %. Con el volumen real de este proyecto, el 1 % es menos de una petición, así que un solo reinicio agota el presupuesto. Es muy poco
