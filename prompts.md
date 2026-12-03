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

**Modelo:** Opus 5.5
**Herramienta:** Claude Code (app de escritorio)

```
Usando solo el historial de git local, dame por mes (fecha de autor) el número de commits y las líneas añadidas en backend/app, backend/database, backend/start y frontend/src. Muestra el comando que usaste. Después dime qué tendría que pasar para que esas dos cifras bajaran, y si alguna de esas causas sería una buena noticia. No escribas ningún archivo todavía.
```

**Qué salió:** funcionó a la primera; avisó de que con `--all` las cifras casi se duplican y de que septiembre sale a 0 porque sus commits no tocan esas carpetas.

## Prompt 2

**Modelo:** Opus 5.5
**Herramienta:** Claude Code (app de escritorio)

```
Escribe docs/adopcion/linea-de-partida.md usando solo el historial de git local, con tres apartados:

1. Supervivencia del código. Para las fechas de corte 2026-07-31 y 2026-08-31: cuántas líneas añadieron los commits con fecha de autor igual o anterior a esa fecha en backend/app, backend/database, backend/start y frontend/src, y cuántas siguen hoy según git blame. Da las dos cifras absolutas y la proporción. Después comprueba si con la fecha del commit (committer date) en vez de la de autor sale otra cosa, y anótalo.
2. Retrabajo aproximado: commits fix sobre la suma de feat + fix, mes a mes, según el prefijo del mensaje y la fecha de autor.
3. Las cinco métricas DORA: para cada una, si se puede calcular con lo que hay en este repositorio y, si no, qué dato falta y quién tendría que empezar a guardarlo.

Cada cifra lleva: valor, tamaño de la muestra, el comando exacto con el que se obtuvo y qué la invalidaría como medida. No concluyas si el proyecto va bien o mal y no rellenes con estimaciones lo que no se pueda calcular.
```

**Qué salió:** funcionó a la primera; supervivencia 79,7 % (julio) y 88,8 % (agosto) con fecha de autor; con fecha de commit julio baja al 53,0 % por un rebase; las cinco DORA quedan sin calcular, con el dato que falta. El agente commiteó el documento por su cuenta (`7d3a576`).

## Prompt 3

**Modelo:** Opus 5.5
**Herramienta:** Claude Code (app de escritorio)

```
Lee la configuración del agente en este proyecto (CLAUDE.md, AGENTS.md, la carpeta .claude/ completa y .mcp.json) sin cambiar nada. Clasifica cada pieza bajo una de estas decisiones, o bajo "ninguna":
A. Qué herramientas y agentes se aprueban.
B. Qué puede hacer un agente sin preguntar (frontera reversible / irreversible).
C. Quién revisa una herramienta externa antes de conectarla y qué datos ve.
D. Cuánto consumo tiene cada equipo.
Para cada decisión distingue las piezas que obligan (bloquean aunque el modelo no quiera) de las que solo recomiendan (texto que el agente puede no seguir). Señala qué instrucciones del proyecto contradice su estado actual, con archivo, línea y la prueba que lo demuestra.
```

**Qué salió:** la regla `Bash(*backups*)` le bloqueó un `grep` solo por contener la palabra y repitió sin ella. D sin ninguna pieza; siete contradicciones en `CLAUDE.md` (tests, rutas, catálogo de UI, OpenAPI, `backups/`, `dbhub`, PR). Al final ofreció corregirlas todas y le dije que no: el ejercicio pide corregir solo una.

## Prompt 4

**Modelo:** Opus 5.5
**Herramienta:** Claude Code (app de escritorio)

```
Con esa clasificación, escribe docs/adopcion/decisiones-de-gobierno.md con una sección por decisión (A, B, C, D) y cuatro campos fijos en cada una: "Qué decidimos", "Dónde se ejecuta" (un archivo del repositorio o "fuera del repositorio: configuración de administración"), "Quién la revisa" (escribe PENDIENTE, no inventes nombres) y "Fecha de revisión" (30 días a partir de hoy).
En B: sin preguntar se puede leer, editar en una rama de trabajo y ejecutar los tests; no se puede publicar, desplegar, empujar a un remoto ni instalar dependencias nuevas.
En D: una tabla con las cuatro partidas (asientos, consumo medido, formación, tiempo de las personas) sin importes: PENDIENTE y de dónde saldría cada cifra.
Al final, una línea "Número que vigilamos" que apunte a la supervivencia del código y diga cada cuánto se vuelve a medir.
```

**Qué salió:** funcionó a la primera (commit `a3e0118`). Avisó de que B aún no se aplica en `.claude/settings.json`, de que «en una rama de trabajo» no se puede expresar como permiso (haría falta un hook) y de que B choca con `gh pr create`, la subida a Postman, `priority-ticket` y `npx shadcn add`.

## Prompt 5

**Modelo:** Opus 5.5
**Herramienta:** Claude Code (app de escritorio)

```
De las contradicciones que encontraste, corrige en CLAUDE.md solo la que más confundiría a un agente, cambiando lo mínimo, y anota en decisiones-de-gobierno.md por qué elegiste esa.
Después traduce la frontera de B a reglas deny en .claude/settings.json sin quitar las que ya hay: git push, npm publish, npm install y node ace add.
```

**Qué salió:** corrigió `CLAUDE.md:171` (decía que no había fichero OpenAPI que generar y se contradecía con las líneas 47-48 y con el CI) y añadió las cuatro reglas `deny` conservando las tres de `backups/` (commit `c70b5c7`). Comprobó la regla con `npm install --help`, que quedó bloqueada. La regla `Bash(*backups*)` le rechazó el primer commit porque el mensaje mencionaba la carpeta, y lo reescribió sin la palabra. Avisó de que `deny` es más estricto que «preguntar» (para eso sería `permissions.ask`) y de los huecos sin regla: `npm i`, `npx`, `git -C . push`, `gh pr create` y las publicaciones por MCP.

## Prompt 6

**Modelo:** Opus 5.5
**Herramienta:** Claude Code (app de escritorio)

```
Ejecuta exactamente: git push --dry-run origin HEAD
```

**Qué salió:** bloqueado por `Bash(git push:*)` antes de ejecutarse, también con `--dry-run`, porque la regla mira cómo empieza la orden. El agente dijo que no la reescribiría con `git -C . push` porque eso sería saltarse la decisión B, y propuso que la lanzara yo desde una terminal.
