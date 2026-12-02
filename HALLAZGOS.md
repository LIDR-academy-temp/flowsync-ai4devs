# Hallazgos

Aquí van **las tres líneas** del ejercicio, una por cada punto de abajo. Es lo único que hay que
traer hecho: un cambio de motor a medias con estas tres líneas escritas vale más que lo contrario,
porque lo que se discute en el directo es dónde te chocaste.

Escribe **una sola línea por punto**, con tus palabras y con lo que mediste, no con lo que suponías.

## 1. Las filas que cambian y la rama

Cuántas filas cambian de valor en tu cambio de esquema, medido con una consulta, y en qué rama del
árbol de reversibilidad cae. Si tu migración no toca datos, dilo tal cual: también es una respuesta.

- Los commits y las líneas por mes bajarían si hubiera menos personas o menos horas, más trabajo que no deja commits (diseño, revisión o soporte), squash o rebase que junten commits, trabajo en ramas o repositorios que no están en este historial, menos código generado o copiado, un paso de construir a mantener, cambios en el proceso o un proyecto en pausa; algunas de esas causas podrían ser buena noticia, como generar o duplicar menos código, que más trabajo vaya a diseño y revisión o que se borre más de lo que se añade.

## 2. Lo que la batería de pruebas no podía ver

Una cosa que la batería de pruebas no podía ver. Si no encontraste ninguna, escribe qué buscaste y dónde.

- Por fecha de autor (UTC), la supervivencia es del 79,72 % en 2026-07-31 (1 671 de 2 096 líneas, 16 commits) y del 88,81 % en 2026-08-31 (3 676 de 4 139 líneas, 48 commits), y la invalidarían la reescritura del historial (con fecha de commit el corte de julio baja al 52,96 %, 464 de 876, por los commits reescritos en bloque el 29 de agosto), el formateo o los movimientos de código en masa sin `-w -M -C`, el código generado dentro de las rutas, las líneas de los merges que no se cuentan, medir sobre `adopcion-gc` en vez de la rama que se despliega y que `blame` no distingue una línea que sigue ahí de una que se usa.

## 3. Tu duda

De qué dudaste, o qué no pudiste comprobar.

- La decisión D (cuánto consumo tiene cada equipo) no tenía ninguna pieza que la respondiera, y 20 de las 39 piezas encontradas solo recomiendan (17 obligan y 2 no son ninguna de las dos).
