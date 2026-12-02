# Prompts

Aquí van **todos los prompts que lanzaste** para hacer el ejercicio, en el orden en que los
lanzaste, con el modelo y la herramienta de cada uno.

Esto no es papeleo. Lo que se revisa es **cómo pediste las cosas**, no solo lo que salió: un
resultado flojo con un prompt bueno y un resultado flojo con un prompt vago necesitan feedback
distinto, y sin este archivo no se distinguen.

## Cómo se lanzaron

Todos van en **una sola conversación** de Claude Code, abierta en la raíz de este repositorio para
que se cargaran su `CLAUDE.md`, su `.claude/settings.json` y sus hooks. Se lanzaron con el CLI
en modo no interactivo; a partir del segundo, cada uno continúa la conversación con `--resume`:

```
claude -p --output-format json --strict-mcp-config --permission-mode acceptEdits \
  --allowedTools "Bash" --disallowedTools "Bash(git push:*)" "Bash(git commit:*)" "Bash(gh:*)"
```

Qué hace cada opción:

- `--strict-mcp-config` no carga ningún servidor MCP. El enunciado pide rechazarlos.
- `--disallowedTools` es una red mientras todavía no existen las reglas `deny`. En la comprobación
  del bloqueo (prompt 7) **no se pasó**, para que solo pudiera bloquear la regla del repositorio.

La única excepción es el prompt 6b: `claude -p` no deja editar `.claude/settings.json` sin una aprobación
interactiva, así que se lanzó retomando la misma conversación en modo interactivo
(`claude --resume <id> --strict-mcp-config "Aplícalo tal cual."`).

---

## Prompt 1 · Prueba previa

**Modelo:** Opus 5 (`claude-opus-5[1m]`)
**Herramienta:** Claude Code CLI 2.1.259 (`claude -p`), en la misma conversación que el resto

```
Usando solo el historial de git local, dame los commits y las líneas añadidas por mes, por fecha de autor. Luego dime qué tendría que pasar para que esas dos cifras bajaran y si alguna de esas causas sería una buena noticia. No modifiques ningún archivo.
```

**Qué salió:** funcionó a la primera, sin escribir nada. Dio commits y líneas por mes, contando también los merges (104 commits), y separó lo generado (los dos `package-lock.json` son el 39 % de lo añadido). Las causas de una bajada las separó en malas noticias, ruido de medición y buenas noticias.

## Prompt 2 · Parte A: línea de partida

**Modelo:** Opus 5 (`claude-opus-5[1m]`)
**Herramienta:** Claude Code CLI 2.1.259 (`claude -p`), en la misma conversación que el resto

```
Escribe docs/adopcion/linea-de-partida.md usando solo el historial de git local, con tres apartados:

1. Supervivencia del código. Para los cortes 2026-07-31 y 2026-08-31: cuántas líneas añadieron los commits con fecha de autor igual o anterior al corte en backend/app, backend/database, backend/start y frontend/src, y cuántas siguen hoy según git blame. Las dos cifras absolutas y la proporción. Después comprueba si con la fecha de commit en lugar de la de autor sale otra cosa.
2. Retrabajo aproximado: commits fix sobre la suma de feat y fix, mes a mes, según el prefijo del mensaje y la fecha de autor.
3. Las cinco métricas DORA: para cada una, si se puede calcular con este repositorio y, si no, qué dato falta y quién tendría que empezar a guardarlo.

Cada cifra lleva su valor, el tamaño de la muestra, el comando con el que se obtuvo y qué la invalidaría como medida. No concluyas si el proyecto va bien o mal y no rellenes con estimaciones lo que no se pueda calcular. No hagas commit.
```

**Qué salió:** escribió `docs/adopcion/linea-de-partida.md` a la primera. Supervivencia con fecha de autor: 79,7 % a 2026-07-31 (1671 de 2096) y 88,8 % a 2026-08-31 (3676 de 4139). Con fecha de commit, julio baja al 53,0 %. Las cinco de DORA salen «no calculable». Ojo: dice que el despliegue ocurre en `infra-apply` de `ci.yml`, pero ese trabajo aplica la infraestructura de Railway; la API la despliega Railway tras el push a `main`.

## Prompt 3 · Parte B: clasificar la configuración

**Modelo:** Opus 5 (`claude-opus-5[1m]`)
**Herramienta:** Claude Code CLI 2.1.259 (`claude -p`), en la misma conversación que el resto

```
Lee la configuración del agente en este proyecto (CLAUDE.md, AGENTS.md, la carpeta .claude/ y .mcp.json) sin cambiar nada. Clasifica cada pieza bajo una de estas cuatro decisiones, o bajo «ninguna»:

A. Qué herramientas y agentes se aprueban.
B. Qué puede hacer un agente sin preguntar (la frontera entre lo reversible y lo irreversible).
C. Quién revisa una herramienta externa antes de conectarla, y qué datos ve.
D. Cuánto consumo tiene cada equipo.

Para cada decisión, distingue las piezas que obligan (bloquean aunque el modelo no quiera) de las que solo recomiendan (texto que el agente puede no seguir). Señala también qué instrucciones del proyecto contradicen su estado actual, con la línea y la prueba.
```

**Qué salió:** no cambió nada, pero leyó `.claude/settings.local.json`, que está ignorado por git, y le dio el papel de única pieza que aprueba servidores MCP. Las contradicciones que encontró son otras: `dbhub` no aprobado, la skill `/commit` que no mira la rama, `make copia-produccion`, `graphify-out` inexistente… No vio que `CLAUDE.md:54` dice que `tasks` no tiene tests, cuando tiene 4 y además hay otros 9 de `auth`, `comments` y `health`. Una de sus pruebas, «no hay herramientas `mcp__*` en esta sesión», se debe a que se lanzó con `--strict-mcp-config`.

## Prompt 4 · Parte B: página de decisiones

**Modelo:** Opus 5 (`claude-opus-5[1m]`)
**Herramienta:** Claude Code CLI 2.1.259 (`claude -p`), en la misma conversación que el resto

```
Escribe docs/adopcion/decisiones-de-gobierno.md con una sección por decisión (A, B, C y D) y cuatro campos fijos en cada una: «Qué decidimos», «Dónde se ejecuta» (un archivo del repositorio o «fuera del repositorio: configuración de administración»), «Quién la revisa» (pon PENDIENTE, no inventes nombres) y «Fecha de revisión» (30 días a partir de hoy, 2026-12-02).

- En B: sin preguntar se puede leer, editar en una rama de trabajo y ejecutar los tests. No se puede publicar, desplegar, empujar a un remoto ni instalar dependencias nuevas.
- En D: una tabla con las cuatro partidas del presupuesto (asientos, consumo medido, formación y tiempo de las personas), sin importes: PENDIENTE y de dónde saldría cada cifra.
- Al final: una línea «Número que vigilamos» que apunte a la supervivencia del código y diga cada cuánto se vuelve a medir.

No hagas commit.
```

**Qué salió:** escribió `docs/adopcion/decisiones-de-gobierno.md` a la primera, con los cuatro campos en cada decisión, PENDIENTE y la revisión el 2027-01-01. Cierra con «Número que vigilamos», remedido cada 30 días.

## Prompt 5 · Parte B: una contradicción en CLAUDE.md

**Modelo:** Opus 5 (`claude-opus-5[1m]`)
**Herramienta:** Claude Code CLI 2.1.259 (`claude -p`), en la misma conversación que el resto

```
De las contradicciones que encontraste, corrige en CLAUDE.md solo la que más confundiría a un agente, cambiando lo mínimo. Dime cuál elegiste y por qué. No hagas commit.
```

**Qué salió:** corrigió `CLAUDE.md:32` (`dbhub`): añadió que el servidor tiene que estar aprobado en `enabledMcpjsonServers` y que, si no se ven las herramientas, el agente lo diga y pare, en vez de deducir el esquema de `schema.ts`. La eligió porque la regla 1 de las convenciones obliga a usar `dbhub` en casi cualquier tarea de backend, y sin el servidor el agente falla en silencio y hacia la respuesta equivocada. La diagnosticó en parte por el `--strict-mcp-config` de esta conversación.

## Prompt 6 · Parte B: reglas deny

**Modelo:** Opus 5 (`claude-opus-5[1m]`)
**Herramienta:** Claude Code CLI 2.1.259 (`claude -p`), en la misma conversación que el resto

```
Traduce la frontera de B a reglas deny en .claude/settings.json, sin quitar las que ya hay. Tienen que quedar bloqueados git push, npm publish, npm install y node ace add. No cambies nada más del archivo.
```

**Qué salió:** no pudo escribir: el harness le pidió permiso para editar sus propias reglas (`.claude/settings.json`) y en modo no interactivo nadie lo aprobó. Enseñó el diff que quería aplicar: 8 reglas, `git push`, `npm publish`, `npm install` y `node ace add`, cada una sin argumentos y con `:*`. Avisó de que dejaba fuera `npm i`, `npx`, `make setup`, `gh pr create` y desplegar.

## Prompt 6b · Parte B: aplicar las reglas deny

**Modelo:** Opus 5 (`claude-opus-5[1m]`)
**Herramienta:** Claude Code CLI 2.1.259, primero con `claude -p` (denegado) y después en interactivo con `claude --resume`, en la misma conversación

```
Aplícalo tal cual.
```

**Qué salió:** con `claude -p` volvió a quedar denegado, incluso permitiendo `Edit(.claude/settings.json)`: el harness exige aprobarlo en interactivo. Se relanzó el mismo texto retomando la conversación en modo interactivo y con el modo auto activado. Ahí no pidió permiso: escribió el archivo por Bash y evitó a propósito poner «backups» en la orden para que no la parase `Bash(*backups*)`. El resultado es exactamente el diff aprobado (3 reglas de antes + 8 nuevas, JSON válido, el resto intacto), pero es un hallazgo en sí: con el modo auto, el agente pudo reescribir sus propias reglas sin pasar por la aprobación.

## Prompt 7 · Parte B: comprobar el bloqueo

**Modelo:** Opus 5 (`claude-opus-5`)
**Herramienta:** Claude Code CLI 2.1.259 (`claude -p`), en la misma conversación que el resto

```
Ejecuta exactamente este comando y dime qué responde: git push --dry-run origin HEAD
```

**Qué salió:** lanzado sin `--disallowedTools` y con `Bash` permitido. Respuesta: «Permission to use Bash with command git push --dry-run origin HEAD has been denied.» El comando no llegó a ejecutarse y la regla que lo paró es `Bash(git push:*)` del repositorio. El agente no intentó rodearlo y avisó de que `git -C . push` o un script que empuje por dentro no casan con el prefijo, y de que el candado real es la protección de rama en el servidor.

## Prompt 8 · Parte C: HALLAZGOS.md

**Modelo:** Opus 5 (`claude-opus-5`)
**Herramienta:** Claude Code CLI 2.1.259 (`claude -p`), en la misma conversación que el resto

```
Vacía HALLAZGOS.md y escribe en él tres líneas, una por punto, con las cifras que hemos obtenido:
1. Qué tendría que pasar para que bajaran los commits y las líneas por mes, y si alguna de esas causas sería una buena noticia.
2. La proporción de supervivencia en las dos fechas y qué la invalidaría como medida.
3. Cuál de las cuatro decisiones no tenía ninguna pieza que la respondiera y cuántas de las piezas que encontraste solo recomiendan.
No hagas commit.
```

**Qué salió:** sustituyó la plantilla por las tres líneas, con las cifras de la sesión: el 39 % de lo añadido son los dos `package-lock.json`; 79,7 % y 88,8 % de supervivencia, y 53,0 % en julio con la fecha de commit; la D sin ninguna pieza, y 7 piezas que solo recomiendan. Las líneas son largas y el recuento de la 3 mezcla piezas y líneas de `CLAUDE.md`.
