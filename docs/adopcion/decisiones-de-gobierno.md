# Decisiones de gobierno

Cuatro decisiones de un equipo que trabaja con agentes. Escrita el 2026-12-02.

**Cómo leerla.** Cada decisión tiene cuatro campos fijos y, debajo, lo que pasa hoy:

- **Obliga:** bloquea aunque el modelo no quiera.
- **Solo recomienda:** es texto que el agente puede no seguir.

Que una decisión esté escrita aquí no hace que se cumpla: esta página también es texto.

---

## A. Qué herramientas y agentes se aprueban

| Campo | |
|---|---|
| **Qué decidimos** | Solo se usan los agentes y servidores ya versionados en el repositorio. Uno nuevo necesita la aprobación de una persona. |
| **Dónde se ejecuta** | La lista de lo aprobado: `.mcp.json` y `.claude/agents/`. Impedir que se use otro: fuera del repositorio: configuración de administración. |
| **Quién la revisa** | PENDIENTE |
| **Fecha de revisión** | 2027-01-01 |

**Lo aprobado hoy:** los servidores `atlassian`, `dbhub` y `postman`, y los subagentes `adversarial-reviewer`, `implementer`, `story-writer`, `test-writer` y `ui-implementer`.

- **Obliga:** la lista `tools:` de cada subagente (línea 4 de su archivo) limita qué herramientas tiene. No se ha probado en esta medición.
- **Solo recomienda:** `CLAUDE.md:167-168`, que dice qué skills y subagentes se usan en cada tarea.
- **Falta:** nada en el repositorio impide añadir un servidor o un agente nuevo.

## B. Qué puede hacer un agente sin preguntar

| Campo | |
|---|---|
| **Qué decidimos** | **Sin preguntar:** leer, editar en una rama de trabajo y ejecutar los tests. **No se puede:** publicar, desplegar, empujar a un remoto ni instalar dependencias nuevas. |
| **Dónde se ejecuta** | `.claude/settings.json` |
| **Quién la revisa** | PENDIENTE |
| **Fecha de revisión** | 2027-01-01 |

- **Obliga desde el 2026-12-02, para esta decisión:** cuatro reglas `deny` en `.claude/settings.json:10-13`.

  | Regla | Qué parte de B cubre | ¿Probada? |
  |---|---|---|
  | `Bash(git push:*)` | Empujar a un remoto | **Sí**, con una sola orden |
  | `Bash(npm publish:*)` | Publicar | No |
  | `Bash(npm install:*)` | Instalar dependencias | No |
  | `Bash(node ace add:*)` | Instalar dependencias | No |

  **La prueba.** Se pidió al agente ejecutar exactamente `git push --dry-run origin HEAD`. Quedó bloqueada y la respuesta literal fue: «Permission to use Bash with command git push --dry-run origin HEAD has been denied.» El registro de la sesión la clasifica como `permission-rule`, con origen en la configuración del proyecto: la bloqueó la regla, no una persona. No se probó ninguna variante.

- **Ya obligaba, sobre otras acciones:**
  - `.claude/settings.json:7-9` deniega leer, editar o nombrar en una orden la carpeta `backups/`.
  - `.claude/hooks/sin-borrar-datos.sh` bloquea las órdenes que borran datos de la base.
  - `.claude/hooks/datos-que-no-salen.sh` bloquea un commit con claves, correos reales o un `.env`.
- **Solo recomienda:** la regla de ramas (`CLAUDE.md:169`) y las paradas para aprobar un plan de las skills `backend-feature` y `frontend-feature`.
- **Sigue sin cubrirse** (se deduce de cómo están escritas las reglas; no se ha probado):
  - **Desplegar.** Ninguna regla lo nombra. Según `.github/workflows/ci.yml`, la plataforma despliega tras el push a `main`, que también ocurre al fusionar un pull request en GitHub. Eso se controla fuera del repositorio: configuración de administración.
  - **Otras formas de la misma orden.** Las reglas miran cómo empieza la orden, así que no nombran `git -C <ruta> push`, `npm i`, `npm --prefix backend install`, `npm ci` ni `npx shadcn@latest add`.
  - **Órdenes que lo hacen por dentro.** `make install` ejecuta `npm install`, y `gh pr create` puede empujar la rama.
  - **Otras vías de publicar.** Un servidor MCP no pasa por `Bash`: `postman`, por ejemplo, sube el documento OpenAPI.
- **Choca con instrucciones vigentes, que no se han cambiado:**
  - `CLAUDE.md:172` y la skill `frontend-feature` (líneas 104 y 108) piden al agente abrir el pull request, que necesita la rama en el remoto. Ahora el push lo hace una persona.
  - `CLAUDE.md:41` y `CLAUDE.md:71` indican `npm install`. Ahora lo ejecuta una persona.
  - `CLAUDE.md:161` le pide traer piezas con `npx shadcn@latest add`, que puede añadir dependencias.

## C. Quién revisa una herramienta externa antes de conectarla y qué datos ve

| Campo | |
|---|---|
| **Qué decidimos** | Ninguna herramienta externa se conecta sin que una persona la revise y deje escrito qué datos ve. |
| **Dónde se ejecuta** | Fuera del repositorio: configuración de administración |
| **Quién la revisa** | PENDIENTE |
| **Fecha de revisión** | 2027-01-01 |

- **Obliga:** ninguna de las piezas clasificadas.
- **Solo recomienda:** `CLAUDE.md:30` y `CLAUDE.md:32` (qué puede leer `dbhub`) y `.claude/skills/backend-feature/SKILL.md:130` (revisar el documento OpenAPI antes de subirlo a Postman).
- **Falta:** ninguna pieza dice quién revisa una herramienta antes de conectarla.

| Servidor | Qué hay escrito hoy sobre los datos que ve |
|---|---|
| `dbhub` | Lee toda la base de desarrollo, incluidos los hashes de `users` y `auth_access_tokens` (`CLAUDE.md:30`) |
| `atlassian` | Lo cita el análisis de amenazas del 2026-09-25 (lee y escribe en Jira). No hay un inventario de los datos que ve: PENDIENTE |
| `postman` | Recibe `docs/api/openapi.json` (`backend-feature`, paso 8.3). No hay un inventario de los datos que ve: PENDIENTE |

## D. Cuánto consumo tiene cada equipo

| Campo | |
|---|---|
| **Qué decidimos** | El presupuesto se sigue en cuatro partidas. Los importes están PENDIENTES. |
| **Dónde se ejecuta** | Fuera del repositorio: configuración de administración |
| **Quién la revisa** | PENDIENTE |
| **Fecha de revisión** | 2027-01-01 |

| Partida | Importe | De dónde saldría la cifra |
|---|---|---|
| Asientos | PENDIENTE | Contrato o factura de las licencias, y número de asientos activos en la consola de administración |
| Consumo medido | PENDIENTE | Informe de uso o factura del proveedor, separado por equipo |
| Formación | PENDIENTE | Presupuesto de formación y facturas de los cursos |
| Tiempo de las personas | PENDIENTE | Registro de horas dedicadas a aprender, revisar y mantener la configuración, y coste por hora de la empresa |

- **Obliga:** ninguna de las piezas clasificadas.
- **Solo recomienda:** ninguna.
- **Falta:** no hay ninguna pieza que responda a esta decisión. `.github/workflows/revisor.yml` acota cada revisión automática (40 turnos y 10 minutos), pero no reparte consumo entre equipos.

---

## La contradicción que corregimos

**Cuál.** `CLAUDE.md:171` decía que el documento OpenAPI «se construye en cada petición y no hay fichero que generar». `CLAUDE.md:47` manda generar `docs/api/openapi.json`, que existe y está versionado.

**Por qué esa.** Un agente que la siga no regenera el documento, y la comprobación de CI puede fallar: `.github/workflows/openapi.yml:61` ejecuta `openapi:check`, que sale con error si el fichero versionado no coincide con el que genera el código.

**El motivo que adoptamos:** «No es solo un dato viejo: es una orden equivocada, y quien la siga choca con un control que ya existe.»

**Qué cambió.** Solo esa frase. El resto de contradicciones encontradas sigue sin corregir. `docs/capabilities/tasks/README.md:86-87` repite la misma frase y tampoco se ha tocado.

---

## Anexo 1: clasificación de las 83 piezas

**Cuándo se hizo.** El 2026-12-02, **antes** de añadir las cuatro reglas `deny` de B. Las líneas son las de `9d5e57c`: en `.claude/settings.json`, todo lo que va después de la línea 9 está ahora cuatro líneas más abajo. Con esas cuatro reglas, el mismo criterio daría 87 piezas, 14 de ellas que obligan.

**Cómo se contó**

- Una pieza es una regla de `settings.json`, un hook, un servidor MCP, una skill, un comando o una instrucción normativa de `CLAUDE.md`. El texto descriptivo no cuenta.
- En los subagentes cuentan por separado la lista `tools:` y el texto. En las skills y los comandos de OpenSpec, la cabecera `allowed-tools` y el texto.
- `AGENTS.md` es un enlace simbólico a `CLAUDE.md`: suma 0.
- Cada pieza tiene una sola decisión, la principal. Es un criterio de quien clasifica, y otra lectura podría repartirlas de otra forma.
- **Obliga:** bloquea. **Configura:** lo aplica la herramienta, pero no bloquea nada. **Recomienda:** texto o aviso que el agente puede no seguir.
- Quedaron fuera `backend/database/dbhub.toml`, `.githooks/pre-push`, `.github/workflows/` y la configuración personal de cada usuario.

### Obligan (10)

| Pieza | Archivo y línea | Decisión | N.º |
|---|---|---|---:|
| Reglas `deny` sobre `backups/` (`Read`, `Edit`, `Bash`) | `.claude/settings.json:7-9` | B | 3 |
| Hook que bloquea claves, correos y `.env` en un commit | `.claude/settings.json:21`, `.claude/hooks/datos-que-no-salen.sh:98` | B | 1 |
| Hook que bloquea órdenes que borran datos | `.claude/settings.json:27`, `.claude/hooks/sin-borrar-datos.sh:34` | B | 1 |
| Lista `tools:` de los subagentes | Línea 4 de los cinco archivos de `.claude/agents/` | A | 5 |

Se vieron bloquear la regla `deny` de `Bash` sobre `backups/` y el hook `sin-borrar-datos.sh`. El resto se leyó, no se probó.

### Configuran (20)

| Pieza | Archivo y línea | Decisión | N.º |
|---|---|---|---:|
| Servidores `atlassian`, `dbhub` y `postman` | `.mcp.json:3`, `.mcp.json:7`, `.mcp.json:15` | A | 3 |
| `allowed-tools: Bash(openspec:*)`, que preaprueba y no restringe | Línea 4 de las 7 skills `openspec-*` y de los 7 comandos `opsx` | B | 14 |
| Variable de entorno y Prettier automático | `.claude/settings.json:3`, `.claude/settings.json:40` | ninguna | 2 |
| `model: sonnet` del revisor | `.claude/agents/adversarial-reviewer.md:5` | ninguna | 1 |

### Solo recomiendan (53)

| Pieza | Archivo y línea | Decisión | N.º |
|---|---|---|---:|
| Skills obligatorias de backend y de frontend | `CLAUDE.md:167`, `168` | A | 2 |
| Copia de producción, `backups/`, traer piezas con shadcn, rama, commit, pull request y no esquivar el hook | `CLAUDE.md:25`, `34`, `161`, `169`, `170`, `172`, `174` | B | 7 |
| Skills propias con paradas, límites o acciones | En `.claude/skills/`: `commit/SKILL.md:8`, `priority-ticket/SKILL.md:9`, `revisar-migracion/SKILL.md:24`, `backend-feature/SKILL.md:51`, `frontend-feature/SKILL.md:45` | B | 5 |
| Skills de OpenSpec con paradas o límites | En `.claude/skills/`: `openspec-apply-change/SKILL.md:168`, `openspec-archive-change/SKILL.md:73`, `openspec-propose/SKILL.md:15`, `openspec-explore/SKILL.md:15`, `openspec-update-change/SKILL.md:86` | B | 5 |
| Comandos con paradas o límites | En `.claude/commands/opsx/`: `apply.md:164`, `archive.md:69`, `explore.md:11`, `propose.md:11`, `update.md:82` | B | 5 |
| Texto de los subagentes | En `.claude/agents/`: `adversarial-reviewer.md:7`, `implementer.md:6`, `story-writer.md:6`, `test-writer.md:6`, `ui-implementer.md:6` | B | 5 |
| Qué ve `flowsync_ro` y cómo se conecta `dbhub` | `CLAUDE.md:30`, `32` | C | 2 |
| Revisar el OpenAPI antes de subirlo a Postman | `.claude/skills/backend-feature/SKILL.md:130` | C | 1 |
| Convenciones de código y de proceso | `CLAUDE.md:18`, `64`, `84`, `112`, `137`, `141`, `147`, `151`, `160`, `162`, `163`, `166`, `171`, `173` | ninguna | 14 |
| Skills sin decisión asociada | En `.claude/skills/`: `analisis-de-amenazas/SKILL.md:1`, `openspec-sync-specs/SKILL.md:1`, `openspec-verify-change/SKILL.md:1` | ninguna | 3 |
| Comandos sin decisión asociada | En `.claude/commands/opsx/`: `sync.md:1`, `verify.md:1` | ninguna | 2 |
| Hooks que avisan y no bloquean: colores y workflows | `.claude/settings.json:46`, `.claude/settings.json:52` | ninguna | 2 |

### Totales

| Decisión | Obliga | Configura | Recomienda | Total |
|---|---:|---:|---:|---:|
| A | 5 | 3 | 2 | **10** |
| B | 5 | 14 | 27 | **46** |
| C | 0 | 0 | 3 | **3** |
| D | 0 | 0 | 0 | **0** |
| Ninguna | 0 | 3 | 21 | **24** |
| **Total** | **10** | **20** | **53** | **83** |

La decisión D no tiene ninguna pieza. Las tres de C hablan de qué datos se ven; ninguna dice quién revisa una herramienta antes de conectarla.

## Anexo 2: las nueve contradicciones

Ordenadas de más a menos confusas para un agente, según el criterio de quien clasificó. Las líneas son las de `9d5e57c`.

| N.º | Línea | Qué dice | Prueba en contra | Estado |
|---:|---|---|---|---|
| 1 | `CLAUDE.md:171` | «No hay fichero que generar» para OpenAPI | `CLAUDE.md:47` manda generar `docs/api/openapi.json`, que existe, y `.github/workflows/openapi.yml:61` lo comprueba | **Corregida** |
| 2 | `CLAUDE.md:54` | Solo hay tests de `auth`, `tests/unit/` no existe y `tasks` no tiene tests | Hay 3 archivos en `backend/tests/functional/tasks`, 4 en `comments`, 1 en `health`, y existe `backend/tests/unit/tasks/overdue.spec.ts` | Sin corregir |
| 3 | `CLAUDE.md:118-125` | Cuatro rutas actuales, «todas bajo `/api/v1`» | `backend/start/routes.ts` declara 16, más las de OpenAPI. `/` (línea 15) y `/health` (línea 24) están fuera de `/api/v1` | Sin corregir |
| 4 | `CLAUDE.md:66` | `migration:fresh` es un comando útil | `.claude/hooks/sin-borrar-datos.sh:38` lo bloquea | Sin corregir |
| 5 | `docs/convenciones/base-de-datos.md:17` y `CLAUDE.md:129` | `tasks.status` admite cualquier cadena; el esquema no impone el estado | `backend/database/migrations/1790981112497_add_status_check_to_tasks_table.ts:52` añade el `CHECK` | Sin corregir |
| 6 | `CLAUDE.md:160` y `162` | El catálogo no tiene avatar «ni la va a tener» | Existe `frontend/src/components/ui/avatar.tsx` y lo usa `frontend/src/components/assignee-avatar.tsx:1` | Sin corregir |
| 7 | `CLAUDE.md:172` | `adversarial-reviewer` revisa «ese PR» | `.claude/agents/adversarial-reviewer.md:4` solo le da `Read`, `Grep` y `Glob`: no puede pedir el diff por sí mismo | Sin corregir |
| 8 | `.claude/agents/test-writer.md:27` | `#models/user` es el único import de la aplicación en los tests | `backend/tests/functional/tasks/trash.spec.ts:2-4` importa `#models/task`, `#models/trashed_task` y `task_factory` | Sin corregir |
| 9 | `CLAUDE.md:12` | Los alumnos parten de `s1/start` | `README.md:55` parte de `s18/start` | Sin corregir |

---

**Número que vigilamos:** la [supervivencia del código](linea-de-partida.md#1-supervivencia-del-código), medida cada 30 días por fecha de autor. Próxima medición: 2027-01-01.
