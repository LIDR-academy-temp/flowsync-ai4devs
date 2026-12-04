# Hallazgos

Aquí van **las tres líneas** del ejercicio, una por cada punto de abajo. Es lo único que hay que
traer hecho: un cambio de motor a medias con estas tres líneas escritas vale más que lo contrario,
porque lo que se discute en el directo es dónde te chocaste.

Escribe **una sola línea por punto**, con tus palabras y con lo que mediste, no con lo que suponías.

## 1. Las filas que cambian y la rama

Qué tendría que pasar para que bajaran los commits y las líneas por mes, y si alguna de esas causas sería una buena noticia.

> Si el proyecto dejara de recibir trabajo(terminar las sesiones del curso o abandolar las ramas),para bajar los commits integrar los cambios en un solo commmit al hacer squash del PR, o dejar de versionarse los artefactos generados y se commitean como .adonisjs/, los artefactos de OpenSpec. Entrar en fase de mantenimiento haciendo cambios pequeños y bien acotados, es decir al estar maduro el proyecto.

## 2. La proporción de supervivencia que obtuviste en las dos fechas y qué la invalidaría como medida.

> 2026-07-31 supervivencia 79.72%, 2026-08-31 supervivencia 8.81%.
> Invalidaria:
- Las invalidaria si el codigo no lo escribio el equipo como por ejemplo la infrastructura,  backend/database/schema.ts se regenera desde las migraciones y frontend/src/components/ui/* lo escribe el CLI de shadcn. Al regenerarlos, se borran y se crean líneas sin que nadie las haya tocado. Por ejemplo, b162522 añadió 12 líneas a schema.ts y hoy no queda ninguna.
- La fecha del autor que puede manipular o reescribir(rebases).
- Que solo cubre HEAD de esta rama de trabajo, no mide lo que hay en main ni lo desplegado, y deja fuera los cambios sin commit.


## 3. Cuál de las cuatro decisiones no tenía ninguna pieza que la respondiera y cuántas de las piezas que encontraste solo recomiendan.

> La pieza D - cuanto consumo tiene cada equipo, en la tabla esta sin ninguna pieza.

