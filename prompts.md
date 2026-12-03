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

**Modelo:** Claude Sonnet 5.5 (`claude-sonnet-5-5`)
**Herramienta:** Claude Code (extensión de VS Code)

```
Vamos a realizar una actividad de adopción de agentes de IA sobre el proyecto FlowSync.

En esta primera etapa solo realizaremos una comprobación preliminar del entorno y una medición inicial del historial de Git.

Antes de realizar cualquier análisis:

1. Verifica la rama actual, los remotos y el estado del repositorio.
2. Comprueba que estamos trabajando en la rama adopcion-mb, creada desde upstream/s18/start.
3. Lee la plantilla existente de prompts.md y registra este prompt exactamente como fue enviado, indicando la herramienta y el modelo utilizado. No reconstruyas ni resumas el prompt.
4. Comprueba la disponibilidad de Git y jq.

Después, utilizando exclusivamente el historial local de Git:

- Calcula la cantidad de commits por mes.
- Calcula la cantidad de líneas añadidas por mes.
- Utiliza la fecha de autor de los commits para agrupar los resultados.
- Indica el periodo analizado, los comandos ejecutados y el alcance de la medición.
- Explica qué tendría que pasar para que ambas cifras disminuyeran y si alguna de esas situaciones podría representar una mejora para el proyecto.

No inventes resultados ni completes datos faltantes con estimaciones.

No implementes funcionalidades, no instales dependencias, no conectes servidores MCP y no modifiques backend/ ni frontend/.

No realices commits ni pushes.

En esta etapa, el único archivo que puedes modificar es prompts.md para registrar el prompt original.

Presenta los resultados y cualquier impedimento encontrado. No avances todavía a las partes A, B o C.
```

**Qué salió:** la rama real es `adopcion-eq` (no `adopcion-mb`) y `jq` no está instalado; la medición se hizo solo con `git` y `awk`.

## Prompt 2

**Modelo:** Claude Sonnet 5.5 (`claude-sonnet-5-5`)
**Herramienta:** Claude Code (extensión de VS Code)

```
Continúa con la parte A
```

**Qué salió:** el prompt no decía qué era la parte A; el agente la buscó en el `README.md` de la rama (no lo había leído en el prompt 1) y escribió `docs/adopcion/linea-de-partida.md`. Quedaron dos cosas que decidió el agente sin que se le pidieran: una columna extra sin `package-lock.json` en la medición mensual del prompt 1 (no está en el documento) y la comprobación de código generado y de `Co-Authored-By`.

## Prompt 3

**Modelo:** Claude Sonnet 5.5 (`claude-sonnet-5-5`)
**Herramienta:** Claude Code (extensión de VS Code)

```
Continúa con la parte B
```

**Qué salió:** el agente leyó la configuración del proyecto, escribió `docs/adopcion/decisiones-de-gobierno.md`, corrigió una contradicción en `CLAUDE.md` (la de la línea 54) y añadió las reglas `deny` a `.claude/settings.json`. El `git push --dry-run origin HEAD` quedó denegado. Un matiz: el prompt no repetía las instrucciones de la parte B; el agente las tomó del `README.md` de la rama.

## Prompt 4

**Modelo:** Claude Sonnet 5.5 (`claude-sonnet-5-5`)
**Herramienta:** Claude Code (extensión de VS Code)

```
Continúa con la parte C
```

**Qué salió:** el agente escribió `HALLAZGOS.md` con las tres líneas, reutilizando las cifras ya medidas en las partes A y B, sin volver a medir. El prompt no repetía las instrucciones de la parte C; el agente las tomó del `README.md` de la rama.

## Prompt 5

**Modelo:** Claude Sonnet 5.5 (`claude-sonnet-5-5`)
**Herramienta:** Claude Code (extensión de VS Code)

```
si, finaliza la actividad

[A continuación iba pegado, entero, el enunciado del ejercicio «la línea de partida y las decisiones de
gobierno» (el mismo texto del README.md de la rama). No se reproduce aquí por extensión: es el texto del
ejercicio, no palabras mías.]
```

**Qué salió:** el agente hizo el commit con el comando del enunciado. El `push` y el pull request los hace la persona, porque la regla `deny` de la parte B impide al agente empujar.
