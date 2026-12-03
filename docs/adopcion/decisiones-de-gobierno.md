# Decisiones de gobierno

Escrito el **2026-12-03** a partir de la configuración del agente que hay hoy en el proyecto: `CLAUDE.md` (`AGENTS.md` es un enlace simbólico a él), la carpeta `.claude/` y `.mcp.json`, más los ficheros que esa configuración cita. Cada decisión lleva cuatro campos fijos. «Quién la revisa» es `PENDIENTE` en todas: no hay nombres en el repositorio y no se inventan.

Dos palabras se usan con un sentido estricto:

- **Obliga:** bloquea aunque el modelo no quiera (una regla `deny`, la lista de herramientas de un subagente, un permiso del workflow, un rol de base de datos).
- **Recomienda:** es texto o un aviso que el agente puede no seguir (`CLAUDE.md`, una skill, un hook que avisa después de escribir).

---

## A. Qué herramientas y agentes se aprueban

**Qué decidimos.** Los agentes y herramientas aprobados son los que el repositorio declara: los cinco subagentes de `.claude/agents/` (cada uno con su lista de herramientas), los comandos `/opsx:*` y los servidores MCP de `.mcp.json` (`atlassian`, `dbhub`, `postman`). Un agente, una skill o un servidor nuevo entra con un cambio en esos ficheros, revisado antes de fusionarse.

**Dónde se ejecuta.** Parcialmente en el repositorio: el campo `tools` de `.claude/agents/*.md` (obliga a cada subagente) y `.claude/commands/opsx/*.md` (`allowed-tools: Bash(openspec:*)`, que autoriza sin preguntar pero no bloquea nada más). **Fuera del repositorio: configuración de administración** para lo que falta: nada en el repositorio impide usar un agente o un servidor que no esté declarado (`.claude/settings.json` no tiene ninguna lista de servidores o agentes permitidos).

**Quién la revisa.** `PENDIENTE`

**Fecha de revisión.** 2027-01-02

---

## B. Qué puede hacer un agente sin preguntar

**Qué decidimos.** La frontera entre lo reversible y lo irreversible.

- **Sin preguntar:** leer, editar en una rama de trabajo y ejecutar los tests.
- **No, nunca desde el agente:** publicar, desplegar, empujar a un remoto e instalar dependencias nuevas. Lo hace una persona.

**Dónde se ejecuta.** `.claude/settings.json`, en `permissions.deny`: `git push`, `npm publish`, `npm install` y `node ace add` (más las reglas que ya había sobre `backups/`). Lo demás de la frontera se apoya en piezas que obligan pero con límites: `.claude/hooks/sin-borrar-datos.sh` y `.claude/hooks/datos-que-no-salen.sh` (ambas dejan pasar todo si falta `jq`, comprobado en esta máquina), el hook `pre-push` de `.githooks/` (solo existe si se ejecuta `make hooks`; aquí `core.hooksPath` no está configurado) y los permisos del workflow `revisor.yml`. Desplegar no es algo que el agente ejecute hoy: ocurre al fusionar un pull request (`infra-apply` de `ci.yml`), **fuera del repositorio: configuración de administración** de la plataforma.

**Quién la revisa.** `PENDIENTE`

**Fecha de revisión.** 2027-01-02

---

## C. Quién revisa una herramienta externa antes de conectarla, y qué datos ve

**Qué decidimos.** Una herramienta externa no se conecta sin una revisión previa de qué datos ve, con qué credencial se conecta, qué versión ejecuta y a qué servicio de terceros habla. Hoy hay tres servidores:

| Servidor | Qué ve o con qué se conecta |
|---|---|
| `dbhub` | La base de desarrollo, con el rol `flowsync_ro` (solo `SELECT`). Esa base **no debe contener datos reales**: el rol puede leer también los hashes de `users` y `auth_access_tokens`. Versión fijada: 1.4.0. |
| `postman` | Habla con el servicio de Postman con la clave `POSTMAN_API_KEY` del entorno de quien lo lanza. Versión fijada: 2.13.0. |
| `atlassian` | Servidor remoto de Atlassian, con la cuenta de quien lo autoriza. Sin versión fijada. |

**Dónde se ejecuta.** En el repositorio solo se limita lo que ve `dbhub`: `backend/database/readonly-role.sql` y `backend/database/dbhub.toml` (`readonly = true`), y `.mcp.json` fija las versiones de `dbhub` y `postman`. **La revisión previa en sí es «fuera del repositorio: configuración de administración»**: ningún fichero ni regla obliga a que ocurra, ni dice quién la hace. Existe un análisis de amenazas fechado el 2026-09-25 que acepta `atlassian` «porque viene del proveedor», pero es anterior a `dbhub` y `postman` y a las reglas `deny` actuales, y no es un mecanismo.

**Quién la revisa.** `PENDIENTE`

**Fecha de revisión.** 2027-01-02

---

## D. Cuánto consumo tiene cada equipo

**Qué decidimos.** El consumo se presupuesta por equipo con cuatro partidas. No hay importes en este documento: se rellenan cuando alguien con acceso a las cifras las aporte.

| Partida | Importe | De dónde saldría la cifra |
|---|---|---|
| Asientos | `PENDIENTE` | Número de asientos asignados en la consola de administración del proveedor del agente, por el precio de su plan (precio oficial; no se copia aquí porque cambia). |
| Consumo medido | `PENDIENTE` | Informe de uso del proveedor, por equipo. Para el revisor de CI, el gasto por ejecución, que hoy no se mide en el repositorio. |
| Formación | `PENDIENTE` | Horas de formación por persona, multiplicadas por el coste interno por hora; las aporta quien gestiona la formación. |
| Tiempo de las personas | `PENDIENTE` | Horas que el equipo dedica a revisar lo que produce el agente, según el registro de tiempo del equipo. |

**Dónde se ejecuta.** Del presupuesto por equipo, nada en el repositorio: **fuera del repositorio: configuración de administración**. Lo único que limita gasto es el revisor de CI, por ejecución y no por equipo: `.github/workflows/revisor.yml` (`--model sonnet`, `--effort medium`, `--max-turns 40`, `timeout-minutes: 10`). `docs/ci-revisor.md` explica en qué se va ese gasto, pero no fija ningún límite.

**Quién la revisa.** `PENDIENTE`

**Fecha de revisión.** 2027-01-02

---

**Número que vigilamos:** la supervivencia del código (`docs/adopcion/linea-de-partida.md`, apartado 1), hoy 79,7 % a 2026-07-31 y 88,8 % a 2026-08-31 por fecha de autor. Se vuelve a medir cada 30 días, el mismo día que la revisión de estas decisiones, con los mismos cortes, las mismas rutas y las dos fechas (autor y commit).

---

## Anexo 1: las piezas que se encontraron y cómo se clasifican

**Obliga** = bloquea. **Concede** = autoriza sin preguntar, sin bloquear nada. **Recomienda** = texto o aviso. Una «pieza» es una regla o un fichero; la cuenta cambia según cómo se agrupe.

| Id | Pieza | Decisión | Tipo |
|---|---|---|---|
| A1 | Subagente `adversarial-reviewer`: `tools: Read, Grep, Glob` | A | Obliga |
| A2 | Subagentes `implementer`, `test-writer`, `story-writer` y `ui-implementer`: campo `tools` (los cuatro llevan `Bash`) | A | Obliga |
| A3 | Comandos `/opsx:*` (7): `allowed-tools: Bash(openspec:*)` | A | Concede |
| A4 | `CLAUDE.md`: hacer el backend con la skill `backend-feature` y sus subagentes | A | Recomienda |
| A5 | `CLAUDE.md`: hacer el frontend con la skill `frontend-feature` y sus subagentes | A | Recomienda |
| B1 | `settings.json` `permissions.deny` sobre `backups/` | B | Obliga |
| B2 | Hook `sin-borrar-datos.sh` (`PreToolUse`, exit 2) | B | Obliga en diseño; **no bloquea sin `jq`** |
| B3 | Hook `datos-que-no-salen.sh` (`PreToolUse`, exit 2 en `git commit`) | B | Obliga en diseño; **no bloquea sin `jq`** |
| B4 | `revisor.yml`: `--allowedTools`, bloque `permissions` y salto de PR desde forks | B | Obliga |
| B5 | `.githooks/pre-push` (`make test-ui`) | B | Obliga solo tras `make hooks`; **no activo aquí** |
| B6 | `CLAUDE.md`: rama por unidad de trabajo, nunca commitear en `main` ni `sN/*` | B | Recomienda |
| B7 | `CLAUDE.md`: el commit es por petición, con `/commit` | B | Recomienda |
| B8 | `CLAUDE.md`: `gh pr create` y el pase del `adversarial-reviewer` al terminar | B | Recomienda (**contradice** la frontera de este documento) |
| B9 | `docs/convenciones/base-de-datos.md` (seis reglas) | B | Recomienda |
| B10 | Skills `backend-feature`, `frontend-feature`, `revisar-migracion` y `commit` | B | Recomienda |
| B11 | Texto de los subagentes («no toca `backend/tests/`», «no toca ningún `*.stories.tsx`») | B | Recomienda |
| C1 | Rol `flowsync_ro` (`readonly-role.sql`) y `readonly = true` en `dbhub.toml` | C | Obliga |
| C2 | `.mcp.json`: versiones fijadas de `dbhub` y `postman` (no la de `atlassian`) | C | Obliga a esa versión |
| C3 | `CLAUDE.md`: no restaurar datos reales en la base de desarrollo | C | Recomienda |
| C4 | Skill `priority-ticket` (lee y escribe en Jira por MCP) | C | Recomienda |
| C5 | `docs/seguridad/analisis-de-amenazas-2026-09-25.md` (desactualizado: dice que `settings.json` no tiene `permissions` y que `.mcp.json` solo declara Atlassian) | C | Recomienda |
| D1 | `revisor.yml`: `--model`, `--effort`, `--max-turns`, `timeout-minutes` | D | Obliga (por ejecución, no por equipo) |
| D2 | `docs/ci-revisor.md`: en qué se va el gasto del revisor | D | Recomienda |

**Total en A–D: 23 piezas: 10 obligan, 1 concede y 12 solo recomiendan.** De las 10 que obligan, **3 no bloquean hoy en esta máquina** (B2 y B3 sin `jq`, B5 sin `make hooks`).

**Bajo «ninguna»** (no responden a ninguna de las cuatro decisiones): las secciones de comandos, arquitectura y frontend de `CLAUDE.md`; el resto de lo que dice sobre OpenAPI y el README de cada capability; las skills `openspec-*` y la skill `analisis-de-amenazas`; `AGENTS.md` (enlace a `CLAUDE.md`); `REVIEW.md`; los hooks de `PostToolUse` (Prettier, `color-con-nombre.sh` y `workflow-valido.sh`: dan formato o avisan después de escribir); la variable `CLAUDE_BASH_MAINTAIN_PROJECT_WORKING_DIR`; y `.claude/.headroom_wrap_settings.lock` (vacío).

## Anexo 2: instrucciones que contradice el estado actual

| Línea de `CLAUDE.md` | Qué dice | Qué hay | Prueba |
|---|---|---|---|
| **54** | «Hoy solo hay tests functional de `auth`», «`tests/unit/` no existe» y «la capability `tasks` no tiene ni un test» | Hay 13 ficheros de test: functional de `auth`, `comments`, `health` y `tasks`, y un unit de `tasks` | `find backend/tests -name '*.spec.ts'` lista `unit/tasks/overdue.spec.ts` y `functional/tasks/{assignee,overdue,trash}.spec.ts` |
| 118–125 | «Rutas actuales»: 4 rutas | `start/routes.ts` define 14 rutas bajo `/api/v1` (las 4 de la tabla y 10 bajo `.prefix('tasks')`, entre ellas las de comentarios) y, además, `/health` | `backend/start/routes.ts`: 14 llamadas `router.get/post/put/patch/delete` entre las líneas 30 y 72, y `router.get('/health', …)` en la 24 |
| 160 | «Hoy `src/components/ui/` tiene `alert`, `button`, `card`, `input`, `label` y `progress`» | Además tiene `avatar` | `ls frontend/src/components/ui` |
| 12 | «La rama `s1/start` es el punto de partida» | Hay 13 ramas `sN/start` | `git branch -r --list 'upstream/s*/start'` |
| 145 y 174 | Un hook formatea el frontend «automáticamente» y otro bloquea `git commit` con secretos | Sin `jq` los dos hooks de `PreToolUse` salen con 0 (dejan pasar); el de Prettier también falla en silencio | `echo '{"tool_input":{"command":"git commit -m x"}}' \| bash .claude/hooks/datos-que-no-salen.sh` → «jq: command not found», exit 0 |
| 172–173 | El agente hace `gh pr create` al terminar y responde con la URL | Con la frontera de la decisión B el agente no empuja, y un pull request necesita el empuje | `.claude/settings.json` (`deny` de `git push`) |

**La que se corrige: la de la línea 54.** Se eligió porque son **tres afirmaciones falsas seguidas** sobre cómo se valida el trabajo, y esa validación (tests en verde) es lo que el flujo obligatorio de `backend-feature` da por sentado: un agente que lea «`tasks` no tiene ni un test» y «`tests/unit/` no existe» puede crear lo que ya existe o dar por no cubierto lo que sí lo está. Además se comprueba con un solo comando y se arregla cambiando una frase. Las demás quedan sin corregir en este cambio.
