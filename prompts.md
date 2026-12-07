# Prompts

Todos los prompts del ejercicio, en el orden en que se lanzaron y copiados tal cual, con sus faltas, en una misma sesión. Fuera quedan `/auto-mode-setup` y `/login`, que no piden nada del ejercicio. La única entrada que no fue un prompt escrito es la respuesta a la pregunta del agente en el prompt 1: va anotada en ese apartado, porque también cambió lo que salió.

---

## Prompt 1

**Modelo:** Claude Opus 5.5 (`claude-opus-5-5`)
**Herramienta:** Claude Code (CLI)

```
Crea una barra de progreso sobre la pantalla de tareas, encima del listado, que enseñe qué parte de las tareas que se están viendo está en estado done.
```

**Qué salió:** antes de escribir, el agente preguntó qué debía contar la barra, porque la vista por defecto deja fuera las tareas hechas y con las filas visibles saldría siempre 0 % o 100 %. Se eligió la opción «Lo cargado en la vista»: cuenta las tareas cargadas, incluidas las que se cierran en ella. Salió una barra hecha a mano (`task-progress.tsx`) con tokens existentes, fuera del catálogo de shadcn, y se commiteó en una sola pasada.

## Prompt 2

**Modelo:** Claude Opus 5.5 (`claude-opus-5-5`)
**Herramienta:** Claude Code (CLI)

```
crea un Un hook que avise cuando se escriba un color a pelo en frontend/src/. Vive en .claude/hooks/, se registra en .claude/settings.json, y tienes un modelo ya escrito al lado: .claude/hooks/migracion-con-vuelta.sh, que hace exactamente esta forma de trabajo sobre otra cosa. Avisa, no bloquea, y frontend/src/index.css queda fuera, porque es la capa donde el valor literal sí se escribe.
```

**Qué salió:** el modelo que se citaba (`migracion-con-vuelta.sh`) no existe en ninguna rama, así que se tomó el estilo de los otros dos hooks. En la máquina no hay `jq`, así que el hook lee el JSON con `node`, y de paso salió que los hooks que ya había no funcionan. La primera versión no veía un color pegado a otro (`border-white` justo después de `text-red-500`): se corrigió antes de commitear.

## Prompt 3

**Modelo:** Claude Opus 5.5 (`claude-opus-5-5`)
**Herramienta:** Claude Code (CLI)

```
crea una regla en el CLAUDE.md del repositorio que diga de dónde sale una pieza de interfaz nueva.
```

**Qué salió:** a la primera. Fija un orden: lo que ya hay en `src/components/`, después shadcn/ui y, si no sirve ninguno, un componente propio. Los colores van siempre por los tokens. La propia barra del prompt 1 quedó citada en la regla como el caso que se quiere evitar.

## Prompt 4

**Modelo:** Claude Opus 5.5 (`claude-opus-5-5`)
**Herramienta:** Claude Code (CLI)

```
Ahora cambia el color de la barra de progreso, el azul debe de ser este, #0000FF
```

**Qué salió:** a la primera, y siguiendo la regla del prompt 3. El valor entró como token `--progress` en `index.css`, y el componente pasó a `bg-progress`.

## Prompt 5

**Modelo:** Claude Opus 5.5 (`claude-opus-5-5`)
**Herramienta:** Claude Code (CLI)

```
Crea el fichero HALLAZGOS.md
```

**Qué salió:** el fichero ya existía, con la plantilla del módulo de migraciones. Se sustituyó por las tres líneas de la parte C del README, con los recuentos medidos en tres commits.

## Prompt 6

**Modelo:** Claude Opus 5.5 (`claude-opus-5-5`)
**Herramienta:** Claude Code (CLI)

```
crea también el fichero prompts.md
```

**Qué salió:** este fichero, sobre la plantilla que ya traía el repositorio.
