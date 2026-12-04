# Decisiones de gobierno del uso de agentes en FlowSync

Cuatro decisiones, cada una con dónde se ejecuta y cuándo se revisa. Parte de la inspección del harness del 2026-12-04: lo que hoy solo está escrito como texto se señala como tal.

## A) Qué herramientas y agentes se aprueban

- **Qué decidimos:** solo se usan los servidores MCP declarados en `.mcp.json` (`atlassian`, `dbhub`, `postman`) con versión fijada cuando se lanzan con `npx`, y solo los cinco subagentes de `.claude/agents/`, cada uno con las herramientas de su campo `tools:`. Añadir un servidor, un agente o una skill es un cambio revisado en un PR, no una configuración personal. Hoy la aprobación de los MCP vive en `.claude/settings.local.json`, que no se versiona: eso es un vacío.
- **Dónde se ejecuta:** `.mcp.json`, `.claude/agents/*.md` (campo `tools:`) y `.claude/settings.json`.
- **Quién la revisa:** PENDIENTE
- **Fecha de revisión:** 30 días desde hoy (2026-12-04): 2027-01-03.

## B) Qué puede hacer un agente sin preguntar

- **Qué decidimos:** sin preguntar se puede leer, editar en una rama de trabajo y ejecutar los tests; no se puede publicar, desplegar, empujar a un remoto ni instalar dependencias nuevas. Borrar datos de la base (`migration:fresh`, `db:wipe`, `DROP`, `TRUNCATE`, `compose down -v`) y commitear secretos, correos reales o un `.env` ya están bloqueados. Push, despliegue e instalación de dependencias todavía no tienen ningún bloqueo técnico: hoy esa parte de la frontera es solo texto.
- **Dónde se ejecuta:** `.claude/settings.json` (`permissions` y hooks `PreToolUse`), `.claude/hooks/sin-borrar-datos.sh`, `.claude/hooks/datos-que-no-salen.sh` y `.githooks/pre-push` (activo solo tras `make hooks`).
- **Quién la revisa:** PENDIENTE
- **Fecha de revisión:** 30 días desde hoy (2026-12-04): 2027-01-03.

## C) Quién revisa una herramienta externa antes de conectarla, y qué datos ve

- **Qué decidimos:** ninguna herramienta externa se conecta sin una revisión previa que deje por escrito qué datos va a ver y qué puede escribir. La base solo se expone con el rol `flowsync_ro` en modo `readonly`, sin datos reales; `backups/` queda vetada al agente. Para `atlassian` (remoto, sin versión fijada) y `postman` (con herramientas de escritura) falta esa revisión.
- **Dónde se ejecuta:** `.mcp.json`, `backend/database/dbhub.toml`, `backend/database/readonly-role.sql` y `permissions.deny` de `.claude/settings.json`; la autorización de los conectores remotos, fuera del repositorio: configuración de administración.
- **Quién la revisa:** PENDIENTE
- **Fecha de revisión:** 30 días desde hoy (2026-12-04): 2027-01-03.

## D) Cuánto consumo tiene cada equipo

- **Qué decidimos:** cada equipo tiene un presupuesto con cuatro partidas, y ninguna cifra se da por buena hasta que salga de su fuente. Hoy el repositorio solo limita cada ejecución del revisor de CI (`.github/workflows/revisor.yml`: `--model sonnet`, `--max-turns 40`, `timeout-minutes: 10`), no el consumo por equipo.
- **Dónde se ejecuta:** fuera del repositorio: configuración de administración.
- **Quién la revisa:** PENDIENTE
- **Fecha de revisión:** 30 días desde hoy (2026-12-04): 2027-01-03.

| Partida | Importe | De dónde sale el dato |
|---|---|---|
| Asientos | PENDIENTE | Licencias asignadas en la configuración de administración, fuera del repositorio. |
| Consumo medido | PENDIENTE | Panel de uso de la configuración de administración, más las ejecuciones de `revisor.yml` en GitHub Actions (`docs/ci-revisor.md`, según `revisor.yml:9`, explica en qué se va el dinero). |
| Formación | PENDIENTE | Coste de la formación contratada; no hay registro en el repositorio. |
| Tiempo de las personas | PENDIENTE | Registro de horas del equipo, fuera del repositorio. Git solo da commits y fechas, no horas. |

Número que vigilamos: la supervivencia del código de `docs/adopcion/linea-de-partida.md` (apartado 1, proporción b/a: 79,72 % al corte 2026-07-31 y 88,81 % al 2026-08-31), que se vuelve a medir cada 30 días con los mismos comandos.
