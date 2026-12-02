# Decisiones de gobierno de la adopción

Fecha: 2026-12-02. Cuatro decisiones, cuatro campos fijos cada una. Lo que no está decidido va como PENDIENTE y no se rellena con una estimación.

La medición de partida que acompaña a este documento está en [`linea-de-partida.md`](linea-de-partida.md).

---

## A. Qué herramientas y agentes se aprueban

**Qué decidimos.** Un agente usa las herramientas que su definición le da y ninguna más, y un servidor MCP solo se conecta si está aprobado por su nombre.

- Subagentes aprobados, con la lista blanca que ya llevan en su `tools:`: `adversarial-reviewer` (solo lectura: `Read, Grep, Glob`), `test-writer`, `story-writer`, `ui-implementer` e `implementer`.
- Servidores MCP declarados en `.mcp.json`: `atlassian` (aprobado hoy), `dbhub` y `postman` (**no aprobados hoy**).
- No hay lista de permitidos (`permissions.allow`) ni modo por defecto (`defaultMode`) en `.claude/settings.json`: todo lo que no esté denegado depende del modo de permisos que elija cada sesión. Cerrar eso es PENDIENTE.

**Dónde se ejecuta.**

- La lista blanca por agente: `.claude/agents/*.md`, campo `tools:` del frontmatter. La impone el runtime.
- La aprobación de servidores MCP: **fuera del repositorio: configuración de administración.** Vive en `.claude/settings.local.json` (`enabledMcpjsonServers`), que está ignorado por una regla global de git (`~/.config/git/ignore`), así que es por máquina y no viaja en el clon.
- Lo que solo es texto, y por tanto no se ejecuta en ningún sitio: la obligación de pasar por las skills `backend-feature` y `frontend-feature` (`CLAUDE.md:167`, `:174`) y las «reglas que no se negocian» de los agentes (`implementer` no toca `backend/tests/`, `ui-implementer` no toca `*.stories.tsx`): los dos llevan `Write` y `Edit` sin restricción de ruta.

**Quién la revisa.** PENDIENTE.

**Fecha de revisión.** 2027-01-01.

---

## B. Qué puede hacer un agente sin preguntar

**Qué decidimos.** La frontera es la reversibilidad: lo que se deshace con `git checkout` o volviendo a lanzar un comando no pregunta; lo que sale del portátil o borra datos, sí.

Sin preguntar:

- **Leer** cualquier fichero del repositorio, salvo lo denegado.
- **Editar** ficheros **en una rama de trabajo** (cualquiera que no sea `main` ni una `sN/*`).
- **Ejecutar los tests**: `make test`, `make test-ui`, `make test-web`, `node ace test`, los *linters*, el `typecheck` y el `build`.

Preguntando siempre, sin excepción:

- **Publicar** cualquier cosa (un PR, un comentario en un PR o en un ticket, un artefacto, una página).
- **Desplegar** o tocar infraestructura.
- **Empujar a un remoto** (`git push`), con o sin `--force`.
- **Instalar dependencias nuevas** (`npm install <paquete>`, `npx shadcn@latest add …`, `npx -y …`). Reinstalar lo que ya está en el *lockfile* (`npm ci`, `npm install` sin argumentos) no cuenta como nuevo.

Y además, no se hace ni preguntando desde un agente: abrir o restaurar `backups/`, y borrar datos de una base (`migration:fresh`, `migration:reset`, `db:wipe`, `docker compose down -v`, `DROP`, `TRUNCATE`).

**Dónde se ejecuta.**

- `.claude/settings.json`, bloque `permissions.deny`: las tres reglas de `backups/`.
- `.claude/hooks/sin-borrar-datos.sh` (`PreToolUse` sobre Bash, `exit 2`): el borrado de datos.
- `.claude/hooks/datos-que-no-salen.sh` (`PreToolUse` sobre Bash, `exit 2`): secretos, correos reales y ficheros `.env` en un `git commit`, con registro en `docs/seguridad/registro-de-bloqueos.md`.
- `backend/database/dbhub.toml` y el rol `flowsync_ro`: la lectura de la base es de solo lectura por privilegios, no por confianza.
- Las cuatro prohibiciones de arriba (publicar, desplegar, empujar, instalar) **no tienen hoy punto de ejecución**: ninguna regla ni hook las comprueba. Lo que falta: `permissions.ask` o `deny` para `Bash(git push:*)`, `Bash(gh pr create:*)`, `Bash(gh pr comment:*)`, `Bash(npm install:*)` y `Bash(npx:*)` en `.claude/settings.json`, y **fuera del repositorio: configuración de administración** para la rama (protección de `main` y de `sN/*`, que es lo único que impide de verdad un `push` directo). PENDIENTE.
- Tampoco se ejecuta en ningún sitio la regla de rama de `CLAUDE.md:169`: `.claude/skills/commit/SKILL.md` commitea sin mirar en qué rama está, y ningún hook mira la rama.
- Dos hooks más (`color-con-nombre.sh`, `workflow-valido.sh`) son `PostToolUse`: avisan después de escribir, no frenan nada. Su cabecera lo dice.

**Quién la revisa.** PENDIENTE.

**Fecha de revisión.** 2027-01-01.

---

## C. Quién revisa una herramienta externa antes de conectarla, y qué datos ve

**Qué decidimos.** Antes de conectar un servidor MCP se escribe, en el propio repositorio, qué datos ve y por dónde salen; sin eso, no se aprueba. La versión se fija (`@paquete@x.y.z`) y la credencial no se escribe en ningún fichero versionado.

Lo que ve cada uno de los tres declarados hoy:

| Servidor | Aprobado | Qué ve | Qué sale, y hacia dónde |
|---|---|---|---|
| `dbhub` | No | Todo el esquema `public` de la base de **desarrollo** por `SELECT`, incluidos los hashes de `users` y `auth_access_tokens` (`CLAUDE.md:30`) | Nada: proceso local, `readonly = true`, rol sin escritura |
| `postman` | No | Lo que se le pase de la colección y de las peticiones | A la nube de Postman. `POSTMAN_API_KEY` aparece **solo** en `.mcp.json:23`: de quién es esa credencial y de dónde sale, PENDIENTE |
| `atlassian` | Sí | Los tickets de Jira del usuario conectado | A Atlassian, y **escribe**: `priority-ticket` mueve el estado del ticket y publica un comentario con el enlace al PR. Alcance declarado: PENDIENTE |

**Dónde se ejecuta.**

- La declaración de cada servidor y la versión fijada: `.mcp.json`.
- Qué ve `dbhub` y con qué privilegios: `backend/database/dbhub.toml` y `backend/database/readonly-role.sql`.
- La aprobación en sí: **fuera del repositorio: configuración de administración** (`.claude/settings.local.json`, ignorado por git). Hoy no queda constancia de ninguna revisión en el repositorio, y el `npx -y` de `dbhub` y `postman` descarga el paquete en cada arranque sin *lockfile*.

**Quién la revisa.** PENDIENTE.

**Fecha de revisión.** 2027-01-01.

---

## D. Cuánto consumo tiene cada equipo

**Qué decidimos.** El presupuesto se mira por cuatro partidas separadas, y ninguna se da por buena sin la fuente de la que sale la cifra. Sin importes: hoy no hay ninguno medido.

| Partida | Importe | De dónde saldría la cifra |
|---|---|---|
| Asientos (licencias) | PENDIENTE | Configuración de administración de la organización: número de asientos activos × precio del plan. Fuera del repositorio. |
| Consumo medido | PENDIENTE | Hoy **no se mide nada**. Haría falta: el panel de uso de la organización para las sesiones de las personas, y el historial de ejecuciones de GitHub Actions para el revisor de CI. Ojo: el revisor consume el token de `claude setup-token` de quien lo acuñó, es decir **su suscripción Pro/Max** (`docs/ci-revisor.md:48-52`), así que hoy ese gasto no es atribuible a un equipo. |
| Formación | PENDIENTE | Horas de curso o sesión × coste hora, de quien lleve la formación. Fuera del repositorio. |
| Tiempo de las personas | PENDIENTE | Horas dedicadas a adoptar y mantener esto (escribir skills, hooks, revisar PR del agente) × coste hora. No hay registro de horas en el repositorio: el historial de git da commits y líneas, no tiempo. |

Los únicos topes que existen hoy son por ejecución y están en `.github/workflows/revisor.yml`: `--model sonnet`, `--effort medium`, `--max-turns 40` y `timeout-minutes: 10`. Acotan el gasto de una revisión; no miden ni reparten nada.

**Dónde se ejecuta.** **Fuera del repositorio: configuración de administración** (asientos, panel de uso, facturación). En el repositorio solo viven los topes por ejecución de `.github/workflows/revisor.yml` y su explicación en `docs/ci-revisor.md`.

**Quién la revisa.** PENDIENTE.

**Fecha de revisión.** 2027-01-01.

---

**Número que vigilamos.** La supervivencia del código: de las líneas que los commits añadieron en `backend/app`, `backend/database`, `backend/start` y `frontend/src` hasta un corte, cuántas sigue atribuyéndoles `git blame` hoy — hoy, **3 676 de 4 139 (88,8 %)** para el corte del 2026-08-31 por fecha de autor, con una muestra de 13 commits. Se vuelve a medir **cada 30 días**, el mismo día que toca revisar estas cuatro decisiones (el próximo, 2027-01-01), con los comandos y las advertencias de [`linea-de-partida.md`](linea-de-partida.md), moviendo el corte pero conservando los dos anteriores para poder comparar.
