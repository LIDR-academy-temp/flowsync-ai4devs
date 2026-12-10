# Hallazgos

1. Los commits y las líneas añadidas por mes bajarían si se trabaja menos o el trabajo queda bloqueado (mala noticia), pero también si se acaba el andamiaje inicial, se dejan de versionar archivos generados, se reutiliza más o se borra más de lo que se añade (buena noticia), o si solo cambia la forma de medir (squash, otra rama, otra fecha), que no es noticia: casi el 40 % de las 50.127 líneas añadidas son los dos `package-lock.json`.

2. La supervivencia en `backend/app`, `backend/database`, `backend/start` y `frontend/src` es del 79,72 % para lo escrito hasta el 2026-07-31 (1.671 de 2.096 líneas, 3 commits) y del 88,81 % hasta el 2026-08-31 (3.676 de 4.139, 13 commits), sobre el HEAD `9d5e57c`; la invalidan un commit de formato o mover código entre archivos (`git blame` lo cuenta como desaparecido), el código generado dentro de esas carpetas, lo pequeño de la muestra y las fechas reescritas: con la fecha del commit en vez de la de autor, el primer corte cae al 52,97 % (464 de 876).

3. La decisión D (cuánto consumo tiene cada equipo) no tenía ninguna pieza que la respondiera, y en C ninguna dice quién revisa una herramienta externa antes de conectarla; de las 37 piezas que clasifiqué en A, B o C, 22 solo recomiendan.
