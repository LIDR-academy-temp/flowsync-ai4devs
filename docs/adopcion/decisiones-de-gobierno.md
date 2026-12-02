# Decisiones de gobierno

Cuatro decisiones sobre cómo se usan los agentes en FlowSync. Cada una dice qué se decidió, en qué archivo de este repositorio se ejecuta (o si vive fuera, en la configuración de administración), quién la revisa y cuándo. Escrito el 2026-12-02 a partir de la clasificación de `CLAUDE.md`, `AGENTS.md`, `.claude/` y `.mcp.json` hecha ese día.

## A. Qué herramientas y agentes se aprueban

**Qué decidimos.** Las herramientas aprobadas son las que declara el repositorio y nada más:

- Servidores MCP: los tres de `.mcp.json` (`atlassian`, `dbhub`, `postman`). Hoy los tres están desactivados en este clon por `.claude/settings.local.json`, que no se versiona, así que lo aprobado y lo activo no coinciden.
- Subagentes: los cinco de `.claude/agents/` (`adversarial-reviewer`, `implementer`, `story-writer`, `test-writer`, `ui-implementer`), cada uno limitado a la lista `tools` de su cabecera.
- Skills: las de `.claude/skills/` y los comandos de `.claude/commands/opsx/`.
- Conectores a nivel de usuario (GitKraken, GitHub, Atlassian de la cuenta) no están aprobados por el proyecto: no aparecen en ningún archivo del repositorio y ningún archivo los deniega.

**Dónde se ejecuta.**

- `.mcp.json` (qué servidores existen).
- `.claude/agents/*.md`, campo `tools` (qué puede usar cada subagente).
- `.claude/settings.local.json` (qué servidores están apagados en este clon; fuera del control de versiones).
- Los conectores de usuario: fuera del repositorio, configuración de administración.

**Quién la revisa.** PENDIENTE.

**Fecha de revisión.** 2027-01-01.

## B. Qué puede hacer un agente sin preguntar

**Qué decidimos.** Sin preguntar, un agente puede:

- leer cualquier archivo del repositorio salvo `backups/`;
- editar archivos en una rama de trabajo (ninguna que sea `main` ni una `sN/*`);
- ejecutar los tests (`make test`, `make test-ui`, `node ace test`).

Sin preguntar, un agente no puede:

- publicar (un artefacto, una spec en Postman, un comentario en Jira);
- desplegar;
- empujar a un remoto (`git push`, ni por Bash ni por un conector);
- instalar dependencias nuevas (`npm install <paquete>`, `npx shadcn@latest add`, `npx -y <paquete>`).

**Dónde se ejecuta.** Hoy solo una parte de esta frontera la impone el harness; el resto es texto.

- Impuesto: `.claude/settings.json`, `permissions.deny` (lectura, edición y Bash sobre `backups/`); `.claude/hooks/datos-que-no-salen.sh` (bloquea un `git commit` por Bash que lleve claves, correos reales o un `.env`); `.claude/hooks/sin-borrar-datos.sh` (bloquea `migration:fresh`, `migration:reset`, `db:wipe`, `docker compose down -v`, `DROP` y `TRUNCATE` por Bash).
- Solo texto: `CLAUDE.md`, «Reglas de proceso» (ramas, commit por petición, PR una vez); `.claude/skills/backend-feature/SKILL.md` y `.claude/skills/frontend-feature/SKILL.md` (parada para aprobación, tests e historias congelados por `shasum`); `.claude/skills/revisar-migracion/SKILL.md` (probar solo en `db-test`); el cuerpo de `.claude/agents/*.md` (nada de git que cambie el estado, no instalar, no arrancar servidores).
- Sin ningún archivo que lo imponga: la prohibición de empujar a un remoto, de desplegar, de publicar y de instalar dependencias. No hay regla en `permissions.deny` para `git push`, para `npm install` ni para los conectores que escriben en GitHub, Jira o Postman. `.claude/skills/frontend-feature/SKILL.md` ordena hoy `git push` y `gh pr create` en su paso 8, y `.claude/agents/ui-implementer.md` ordena `npx shadcn@latest add`: las dos skills contradicen esta decisión mientras no se cambien.

**Corrección aplicada el 2026-12-02.** De las contradicciones encontradas se corrigió una sola en `CLAUDE.md`, «Reglas de proceso»: decía que el hook `datos-que-no-salen.sh` revisa «cada `git commit`», y solo revisa los lanzados desde Bash. Ahora lo dice, y añade que los commits se hacen siempre desde Bash porque un conector MCP de git no pasa por el hook. Se eligió esa porque es la única afirmación falsa dentro del propio `CLAUDE.md`: las demás (MCP apagados, `pre-push` sin activar, Postman sin clave) son desajustes del clon o del entorno, y un agente que leyera «cada commit» podría commitear por un conector creyendo que el guardarraíl le cubre.

**Quién la revisa.** PENDIENTE.

**Fecha de revisión.** 2027-01-01.

## C. Quién revisa una herramienta externa antes de conectarla, y qué datos ve

**Qué decidimos.** Ninguna herramienta externa se conecta sin que alguien la haya revisado y haya dejado escrito qué datos ve. Lo que hoy consta sobre cada una:

- `dbhub`: se conecta como `flowsync_ro` (solo `SELECT`), pero ese rol lee toda la base de desarrollo, incluidos los hashes de `users` y `auth_access_tokens`. Escrito en `CLAUDE.md` y en `backend/database/dbhub.toml`. La contraseña sale de `backend/.env` y solo llega al proceso de DBHub.
- `postman`: recibe `docs/api/openapi.json` entero; subirlo es publicarlo fuera del proyecto. Escrito en `.claude/skills/backend-feature/SKILL.md`, paso 8.3. Necesita `POSTMAN_API_KEY` del entorno.
- `atlassian`: lee y escribe tickets de Jira (`.claude/skills/priority-ticket/SKILL.md`). Apunta a `https://mcp.atlassian.com/v1/mcp/authv2`, endpoint que el servidor anuncia retirado para el 2027-03-01. No consta qué datos ve.
- Conectores a nivel de usuario (GitKraken, GitHub, Atlassian de la cuenta): no hay revisión escrita en el repositorio.

La única revisión registrada es el análisis de amenazas `docs/seguridad/analisis-de-amenazas-2026-09-25.md`, que clasificó cadena de suministro (LLM03) y agencia excesiva (LLM06) como `aceptado` sin nombrar revisor.

**Dónde se ejecuta.**

- `.mcp.json` (qué se conecta y con qué credencial).
- `backend/database/dbhub.toml` (qué ve `dbhub`).
- `.claude/skills/analisis-de-amenazas/SKILL.md` (el procedimiento de revisión, cuando alguien lo invoca).
- `docs/seguridad/analisis-de-amenazas-AAAA-MM-DD.md` (el resultado).
- Los conectores de usuario y las credenciales (`POSTMAN_API_KEY`, el token de Atlassian): fuera del repositorio, configuración de administración.

**Quién la revisa.** PENDIENTE.

**Fecha de revisión.** 2027-01-01.

## D. Cuánto consumo tiene cada equipo

**Qué decidimos.** Hoy ningún archivo del repositorio mide ni limita el consumo. Lo único que lo roza es `model: sonnet` en `.claude/agents/adversarial-reviewer.md`, que elige un modelo para un subagente sin medir nada. Se decide llevar cuatro partidas, sin importe hasta que exista la fuente:

| Partida | Importe | De dónde saldría la cifra |
|---|---|---|
| Asientos | PENDIENTE | La facturación de la cuenta de Claude Code: número de licencias asignadas al equipo y su precio. |
| Consumo medido | PENDIENTE | El panel de uso de la cuenta (tokens por persona y por periodo) o la exportación de uso que ofrezca la administración. Nada en este repositorio lo registra. |
| Formación | PENDIENTE | Las horas dedicadas a las sesiones del curso (las ramas `sN/*` y los commits `docs(sN)` del historial dicen cuántas sesiones hubo, no cuánto costaron) y lo pagado por ellas. |
| Tiempo de las personas | PENDIENTE | El registro de horas del equipo sobre tareas en las que intervino un agente. No existe en el repositorio; el historial de git da fechas de commit, no horas trabajadas. |

**Dónde se ejecuta.** Fuera del repositorio: configuración de administración (facturación y panel de uso de la cuenta, registro de horas). En el repositorio solo hay `model: sonnet` en `.claude/agents/adversarial-reviewer.md`.

**Quién la revisa.** PENDIENTE.

**Fecha de revisión.** 2027-01-01.

---

**Número que vigilamos:** la supervivencia del código de `docs/adopcion/linea-de-partida.md`, apartado 1 (líneas añadidas hasta un corte que siguen hoy según `git blame`, por fecha de autor). Se vuelve a medir cada 30 días, en cada fecha de revisión de este documento, con los mismos comandos y añadiendo un corte nuevo por cada mes cerrado.
