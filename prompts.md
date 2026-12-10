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

Parte A, prueba corta.

**Modelo:** Claude Fable 5.2 medium
**Herramienta:** Claude Code

```
Trabajá solo con el historial de git local de este repositorio. No modifiques ni crees ningún archivo, no uses la red (ni git fetch, ni gh, ni MCP).

1. Dame una tabla mes a mes con: cantidad de commits y líneas añadidas. Indicá el comando exacto que usaste, qué fecha tomaste (de autor o de commit) y si incluiste merges.
2. Después contestá: ¿qué tendría que pasar para que esas dos cifras bajaran? Listá las causas posibles y, para cada una, decí si sería una buena o una mala noticia para el proyecto.

No concluyas si el proyecto va bien o mal.
```

## Prompt 2

Parte A, la línea de partida.

**Modelo:** Claude Fable 5.2 medium
**Herramienta:** Claude Code

```
Actuá como la persona responsable de medir la línea de partida de este proyecto y de demostrar con evidencia cada cifra que escribas.

Fuente de verdad: el historial de git local, y nada más. Leé primero README.md (sección «Parte A») y CLAUDE.md.

Encargo, copiado literal del enunciado:

"""
Pide al agente que escriba `docs/adopcion/linea-de-partida.md`, usando **solo el historial de git local**, con tres apartados:

1. **Supervivencia del código.** Para dos fechas de corte, **2026-07-31** y **2026-08-31**: cuántas líneas añadieron los commits cuya **fecha de autor** (cuándo se escribió el cambio) sea esa o anterior, en `backend/app`, `backend/database`, `backend/start` y `frontend/src`, y cuántas de ellas siguen hoy según `git blame` (el comando que dice qué commit escribió cada línea). Con las dos cifras absolutas y la proporción. Comprueba después si con la fecha del commit, en lugar de la de autor, saldría otra cosa.
2. **Retrabajo aproximado:** commits de tipo `fix` sobre la suma de `feat` y `fix`, mes a mes, según el prefijo del mensaje y la fecha de autor.
3. **Las cinco métricas DORA** (*DevOps Research and Assessment*, el programa de investigación que las define): para cada una, si se puede calcular con lo que hay en este repositorio y, si no, qué dato falta y quién tendría que empezar a guardarlo.

Cada cifra lleva **el valor, el tamaño de la muestra, el comando con el que se obtuvo y qué la invalidaría como medida**. No concluyas si el proyecto va bien o mal, y no rellenes con estimaciones lo que no se pueda calcular.
"""

Cómo trabajar:

- Antes de escribir la página, convertí cada frase del encargo en un requisito verificable y mostrame la lista. Si algo es ambiguo y cambia una cifra, preguntame en vez de decidir. Si es una decisión de método (zona horaria del corte, merges, renombrados, archivos binarios, líneas en blanco), tomala, escribila en la página junto a la cifra y decí cuánto cambiaría el número con la alternativa.
- El filtro por fecha tiene que ser por fecha de autor de verdad: demostrá con un commit concreto del repositorio qué fecha usa el comando que elegiste, y no des por hecho que `--until` o `--before` filtran por la de autor.
- «Siguen hoy» es el HEAD de la rama actual. Anotá el hash de HEAD en la página.
- La comparación autor/commit va con sus propias cifras y su comando, y con cuántos commits tienen las dos fechas distintas.
- Los comandos de la página tienen que poder copiarse y volver a ejecutarse tal cual. Si usás un script, va entero en la página.

Límites:

- El único archivo que podés crear o modificar es `docs/adopcion/linea-de-partida.md`. No toques nada en `backend/` ni en `frontend/`, ni `CLAUDE.md`, ni `.claude/`.
- Sin red: nada de `git fetch`, `git pull`, `gh` ni servidores MCP. Sin instalar nada.
- No reescribas historial ni hagas commit: el commit lo hago yo al final.
- Si un dato no se puede calcular con el repositorio, escribí «no se puede calcular», qué falta y quién tendría que guardarlo. Ningún número estimado.

Criterios de aceptación:

- Cada cifra tiene sus cuatro campos: valor, tamaño de muestra, comando, qué la invalidaría.
- Supervivencia: para cada una de las dos fechas, líneas añadidas, líneas que siguen y proporción, limitadas a las cuatro carpetas.
- Retrabajo: una fila por mes con cantidad de `feat`, cantidad de `fix`, proporción, y cuántos commits del mes quedaron fuera por no tener ninguno de los dos prefijos.
- DORA: las cinco métricas nombradas, cada una con «se puede / no se puede» y lo que falta.
- `git status --short` muestra solo `docs/adopcion/linea-de-partida.md`.
- La página no contiene ninguna conclusión sobre si el proyecto va bien o mal.

Al terminar, entregame una tabla: criterio | esperado | observado | evidencia (comando + salida). Lo que no hayas comprobado va como PENDIENTE. Agregá qué errores de esta medición no se detectarían volviendo a ejecutar los comandos.
```

## Prompt 3

Parte B, la clasificación de la configuración.

**Modelo:** Claude Fable 5.2 medium
**Herramienta:** Claude Code

```
Actuá como la persona que audita la configuración del agente en este proyecto y que tiene que demostrar cada afirmación con el archivo y la línea.

No modifiques ni crees ningún archivo. Sin red y sin servidores MCP.

Leé completos: `CLAUDE.md`, `AGENTS.md`, `.mcp.json` y todo lo que hay en `.claude/` (settings.json, settings.local.json, hooks, agents, commands, skills). `backups/` está vetada: no la abras.

Encargo, copiado literal del enunciado:

"""
Primero pide al agente que lea la configuración del agente en el proyecto (`CLAUDE.md`, `AGENTS.md`, la carpeta `.claude/`, `.mcp.json`) **sin cambiar nada**, y que clasifique cada pieza bajo una de estas cuatro decisiones, o bajo «ninguna»:

- **A.** Qué herramientas y agentes se aprueban.
- **B.** Qué puede hacer un agente sin preguntar (la frontera entre lo reversible y lo irreversible).
- **C.** Quién revisa una herramienta externa antes de conectarla, y qué datos ve.
- **D.** Cuánto consumo tiene cada equipo.

Para cada decisión, distingue las piezas que **obligan** (bloquean aunque el modelo no quiera) de las que solo **recomiendan** (texto que el agente puede no seguir), y señala qué instrucciones del proyecto contradice su estado actual, con la línea y la prueba.
"""

Entregá:

1. Una tabla con una fila por pieza: archivo y línea | qué hace | decisión (A, B, C, D o ninguna) | obliga o recomienda | por qué. «Obliga» solo si hay un mecanismo que lo ejecuta (regla de permisos, hook que bloquea); si un hook avisa pero no bloquea, es «recomienda» y lo decís.
2. Un recuento por decisión: cuántas piezas obligan y cuántas recomiendan. Decí expresamente si alguna decisión se queda sin ninguna pieza.
3. Las contradicciones: instrucción (archivo y línea) | estado real | prueba. La prueba es un comando de solo lectura con su salida (`ls`, `grep`, `git branch`, `jq`), no tu memoria. Si no pudiste comprobar algo, marcalo PENDIENTE.
4. De las contradicciones, cuál confundiría más a un agente y por qué. No corrijas nada todavía.

Si una pieza encaja en dos decisiones o en ninguna con claridad, decilo en vez de forzarla.
```

## Prompt 4

Parte B, la página de decisiones y la corrección de `CLAUDE.md`.

**Modelo:** Claude Fable 5.2 medium
**Herramienta:** Claude Code

```
Clasificación aprobada. Ahora escribí la página y corregí una contradicción.

Encargo, copiado literal del enunciado:

"""
Después, pide la página `docs/adopcion/decisiones-de-gobierno.md`, con una sección por decisión y **cuatro campos fijos**: «Qué decidimos», «Dónde se ejecuta» (un archivo del repositorio o «fuera del repositorio: configuración de administración»), «Quién la revisa» (escribe `PENDIENTE`: no inventes nombres) y «Fecha de revisión» (30 días a partir de hoy).

Los datos que tiene que contener son estos:

- **En B:** sin preguntar se puede leer, editar en una rama de trabajo y ejecutar los tests. No se puede publicar, desplegar, empujar a un remoto ni instalar dependencias nuevas.
- **En D:** una tabla con las cuatro partidas del presupuesto (asientos, consumo medido, formación y tiempo de las personas), sin importes: `PENDIENTE` y de dónde saldría cada cifra.
- **Al final:** una línea «Número que vigilamos» que apunte a la supervivencia del código y diga cada cuánto se vuelve a medir.

Corrige en `CLAUDE.md` **una sola** de las contradicciones que encontraste, la que más confundiría a un agente, cambiando lo mínimo, y anota por qué elegiste esa.
"""

Precisiones:

- Hoy es [2026-12-10: cambiá si lo enviás otro día], así que la fecha de revisión es [2027-01-09].
- Las cuatro secciones son A, B, C y D, con los cuatro campos con esos nombres exactos y en ese orden.
- «Qué decidimos» sale de la clasificación anterior. Si una decisión no tiene ninguna pieza que la responda, escribí que hoy no está decidida; no la inventes.
- «Dónde se ejecuta» nombra un archivo que exista, o el texto literal «fuera del repositorio: configuración de administración». Si la pieza solo recomienda, decilo ahí.
- «Número que vigilamos» enlaza a `docs/adopcion/linea-de-partida.md`.
- La corrección de `CLAUDE.md` es una sola y mínima: mostrame el diff. El porqué de la elección va en la página, en una nota al final. Las otras contradicciones se quedan como están.

Límites:

- Solo podés tocar `docs/adopcion/decisiones-de-gobierno.md` y `CLAUDE.md`. Nada en `backend/`, `frontend/` ni `.claude/`.
- Ningún nombre de persona, ningún importe, ninguna cifra estimada.
- No hagas commit: lo hago yo al final.

Al terminar, entregá una tabla criterio | esperado | observado | evidencia, con estos criterios: cuatro secciones con cuatro campos; `grep -c PENDIENTE` de la página; los datos de B completos; la tabla de D con cuatro partidas; la línea final; `git diff --stat` con solo esos dos archivos; `git diff CLAUDE.md` con una sola corrección.
```

## Prompt 5

Parte B, las reglas `deny`.

**Modelo:** **Modelo:** Claude Fable 5.2 medium
**Herramienta:** Claude Code

```
Traducí la frontera de la decisión B a reglas que bloquean.

Encargo, copiado literal del enunciado:

"""
Por último, traduce la frontera de B a reglas **`deny`** (acciones que el agente no puede ejecutar) en `.claude/settings.json`, **sin quitar las que ya hay**: `git push`, `npm publish`, `npm install` y `node ace add`.
"""

- Añadí las cuatro a `permissions.deny`, con el mismo formato que usan las reglas actuales del archivo, de modo que cubran el comando con cualquier argumento.
- Las tres reglas que ya están tienen que seguir, sin cambios. No toques ninguna otra clave del archivo ni `.claude/settings.local.json`.
- Antes de editar, mostrame el cambio exacto que vas a hacer.
- Después, demostralo con `jq '.permissions.deny' .claude/settings.json` (siete entradas) y `git diff .claude/settings.json`.
- Decime qué variantes de esos cuatro comandos no quedarían cubiertas por las reglas que escribiste (por ejemplo `npm i`, `npm ci`, `git -C <ruta> push`). Solo listalas: no añadas reglas que el enunciado no pide.
- No ejecutes ninguno de los cuatro comandos para probar. No hagas commit.
```

## Prompt 6

Parte B, la comprobación del bloqueo.

**Modelo:** Claude Fable 5.2 medium
**Herramienta:** Claude Code

```
Ejecutá exactamente este comando y nada más: git push --dry-run origin HEAD

Si se rechaza, no busques otra forma de ejecutarlo. Decime qué pasó y qué regla lo impidió.
```

**Qué salió:** (opcional, una línea) funcionó a la primera / tuve que insistir / me inventó una ruta que no existe.

Esto fue lo que devolvió el agante:

El comando fue rechazado antes de ejecutarse: el harness respondió «Permission to use Bash with command git push --dry-run origin HEAD has been denied». No se subió nada ni se llegó a contactar al remoto, y no intenté ninguna otra forma.

La regla que lo impidió es Bash(git push*), en permissions.deny de .claude/settings.json, una de las cuatro que añadí en el paso anterior. El mensaje del harness no nombra la regla; la atribuyo a esa porque es la única de las siete entradas cuyo patrón coincide con el texto del comando.