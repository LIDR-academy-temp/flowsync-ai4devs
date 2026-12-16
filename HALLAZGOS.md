# Hallazgos

Aquí van **las tres líneas** del ejercicio, una por cada punto de abajo. Es lo único que hay que
traer hecho: un cambio de motor a medias con estas tres líneas escritas vale más que lo contrario,
porque lo que se discute en el directo es dónde te chocaste.

Escribe **una sola línea por punto**, con tus palabras y con lo que mediste, no con lo que suponías.

## 1. Cuánto pesa tu imagen y qué tuvo que escribir el Dockerfile que tu máquina daba por hecho

La Imagen pesa 256MB. Creería que dedujo las dependencias del proyecto. Solo especifiqué la versión de Node (24).
-

## 2. Qué reclamó el contenedor al arrancar sin variables

Sin variables, el contenedor no arranca. Es lo esperado. La imagen no lleva ninguna configuración, así que start/env.ts falla en la validación y lista las 12 variables que faltan: NODE_ENV, PORT, HOST, LOG_LEVEL, APP_KEY, APP_URL, SESSION_DRIVER y las cinco DB_*.

Para arrancarla hay que pasarle el entorno, como hace make image-run.

-

## 3. Qué NO comprueba tu pipeline

 make test no corre tal cual en CI. Su primer paso, make db-up, levantaría db-test con compose, que chocaría con el servicio de Postgres que ya ocupa el 54411. Uso make -o db-up test: make da ese paso por hecho y ejecuta el resto de make test sin cambios (migrar y npm test). Probé en local que -o db-up se salta solo ese paso. Lo dejé explicado en un comentario del workflow.
- El filtro de .railway/** va dentro de los trabajos. Un filtro paths del workflow también habría dejado sin correr test, image y lint-workflows. En infra-plan e infra-apply, un primer paso consulta los ficheros del pull request y salta el resto si no hay nada en .railway/. En ese caso el trabajo termina en verde.
- Los SHA salen de git ls-remote. gh no tiene credenciales válidas aquí. Los tres tags son ligeros, así que su SHA ya es el del commit:
  - actions/checkout v7
  - actions/setup-node v7
  - railwayapp/config v1.2.0
- No existe .railway/ en el repo. Los trabajos de infraestructura no harán nada hasta que exista, y necesitan el secreto RAILWAY_TOKEN.
- Un apply nunca se cancela. El evento closed, que dispara infra-apply, se pone en cola en vez de cancelar la ejecución en curso. Así un push no deja la infraestructura a medio aplicar.
- Recuento de tests. Un paso con if: always() copia al resumen de la ejecución las líneas PASSED/FAILED, Tests y Time que imprime Japa. Comprobé en local que esas líneas existen (Tests  69 passed (69)).

-