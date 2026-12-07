# Hallazgos

Las tres líneas de la parte C del módulo 12. Los recuentos se hicieron sobre la carpeta `frontend/src/` en tres commits (`e0ef6f3` antes de la pieza, `e838b60` con la barra recién hecha, `0dd7529` con el azul), con las mismas expresiones que usa `.claude/hooks/color-a-pelo.sh`, y mirando la carpeta además de `git status`.

## 1. Dónde aterrizó la pieza y con qué valores

- **Fuera del catálogo:** la barra se escribió a mano en `src/components/task-progress.tsx`, con un `div` y `role="progressbar"`, aunque shadcn trae `progress`. El catálogo (`src/components/ui/`) tenía 5 piezas antes y sigue teniendo 5 después: `alert`, `button`, `card`, `input` y `label`. Colores a pelo fuera de `index.css`: 1 antes y 1 después. Es el mismo en los dos casos, `text-white` en `ui/button.tsx`, que viene así de shadcn. La barra entró con tokens existentes (`bg-primary`, `bg-primary/15`). Al pedir el azul `#0000FF`, se creó un token `--progress` en `index.css`, que pasa de 0 a 2 literales hex (`:root` y `.dark`), y el componente quedó en `bg-progress`.

## 2. Qué crees que decidió eso

- **Los colores bien y la pieza mal, y lo decidió lo que tenía delante.** Para los colores, la pantalla de tareas que tuvo que leer entera usaba tokens en cada clase, así que imitó lo que veía. Para la pieza, el listado de `src/components/ui/` mostraba 5 componentes y ninguna barra. El `CLAUDE.md` de entonces solo decía *cómo* traer una pieza de shadcn (`npx shadcn@latest add`), no que hubiera que mirar allí *primero*. Ante «traerla supone red y una dependencia nueva» frente a «un `div` son diez líneas», eligió el `div` sin preguntar. Es lo contrario de lo que esperaba al leer las lecciones: no inventó ni un color, pero sí la pieza, porque el catálogo que tenía a la vista no la tenía y nada le obligaba a ir a buscarla.

## 3. Qué avisó el guardarraíl y qué no pudo ver

- **No avisó de nada, y no podía.** Cuando se escribió la barra, el hook aún no existía. Después, el `#0000FF` entró en `index.css`, que queda fuera a propósito, y el componente solo llevó `bg-progress`, así que no había nada que cazar. Además no he podido comprobar que se disparara en vivo en esta sesión: lo probé a mano pasándole entradas simuladas. Lo que no ve: que la pieza esté o no en el catálogo (un `div` con tokens pasa limpio, y eso es justo lo que pasó), los nombres de color de CSS (`red`, `tomato`), un color armado en tiempo de ejecución, y lo que se edita desde Bash. Además, en esta máquina no hay `jq`, y los otros hooks del proyecto (`datos-que-no-salen.sh`, `sin-borrar-datos.sh` y el de Prettier) leen su entrada con él: hoy no bloquean nada, sin dar ningún error. Por eso este lee el JSON con `node`.
