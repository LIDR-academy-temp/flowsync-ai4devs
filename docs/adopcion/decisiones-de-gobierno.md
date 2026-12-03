# Decisiones de gobierno del agente

Cuatro decisiones sobre cómo se usa el agente en FlowSync. Cada una dice qué se decide, dónde se hace cumplir, quién la revisa y cuándo. Parte de la revisión de la configuración del 2026-12-02 (`CLAUDE.md`, `.claude/`, `.mcp.json`).

Una pieza **obliga** cuando bloquea aunque el modelo no quiera: `permissions` de `settings.json`, un hook `PreToolUse` que sale con `exit 2`, el campo `tools:` de un subagente, `allowed-tools` de una skill, la versión fijada en `.mcp.json` o los privilegios de un rol de la base. El texto de `CLAUDE.md`, de las skills y del cuerpo de los subagentes solo **recomienda**.

## A. Qué herramientas y agentes se aprueban

**Qué decidimos.** Las herramientas aprobadas son tres servidores MCP con versión fijada:

- `dbhub` en `@bytebase/dbhub@1.4.0`;
- `postman` en `@postman/postman-mcp-server@2.13.0`;
- `atlassian`, remoto y sin versión que fijar. Usa el endpoint `/v1`, que su proveedor da por obsoleto a partir del 2027-03-01.

Los agentes aprobados son los cinco subagentes de `.claude/agents/`, cada uno con su lista de herramientas: `adversarial-reviewer`, `implementer`, `story-writer`, `test-writer` y `ui-implementer`. Solo `implementer` puede usar `dbhub`, y solo `adversarial-reviewer` es de solo lectura. Cualquier otro servidor o agente se aprueba primero por la decisión C. Las skills con `allowed-tools: Bash(openspec:*)` aprueban `openspec` sin preguntar, y eso también cuenta como aprobación.

**Dónde se ejecuta.** Fuera del repositorio: configuración de administración. `.mcp.json` y `.claude/agents/` declaran la lista, pero cada persona puede añadir servidores en su propia configuración, y el repositorio no lo impide.

**Quién la revisa.** PENDIENTE

**Fecha de revisión.** 2027-01-01

## B. Qué puede hacer un agente sin preguntar

**Qué decidimos.**

- **Sin preguntar:** leer el repositorio, editar en una rama de trabajo (cualquiera que no sea `main` ni una `sN/*`) y ejecutar los tests.
- **Preguntando siempre antes:** publicar, desplegar, empujar a un remoto o instalar dependencias nuevas.

Lo que esta decisión deja fuera de «sin preguntar» en los procedimientos de hoy:

- `gh pr create`, que empuja la rama y publica el PR. Lo usan las «Reglas de proceso» de `CLAUDE.md` y el paso 8 de `frontend-feature`.
- La subida a Postman del paso 8.3 de `backend-feature`.
- Mover tickets y comentar en Jira (`priority-ticket`).
- `npx shadcn@latest add`, que puede añadir paquetes a `frontend/package.json` (`frontend-feature`, `ui-implementer`).

Ejecutar los tests incluye que `make test` lanza `make migrate`, que migra también la base de desarrollo (`implementer.md`:23).

**Dónde se ejecuta.** `.claude/settings.json`. En `permissions.deny` están `git push`, `npm publish`, `npm install` y `node ace add`, además del veto de `backups/`. Una regla `deny` es más estricta que «preguntando»: el agente no puede lanzar la orden ni con permiso, y la tiene que lanzar una persona. Siguen sin regla:

- desplegar;
- `gh pr create`, que empuja por dentro;
- las llamadas MCP que publican (Postman, Jira);
- otras formas de instalar: `npm i`, `npm add`, `npm --prefix … install`, `npx`.

La condición «en una rama de trabajo» no se puede expresar con `permissions`: necesita un hook.

**Quién la revisa.** PENDIENTE

**Fecha de revisión.** 2027-01-01

## C. Quién revisa una herramienta externa antes de conectarla y qué datos ve

**Qué decidimos.** Ninguna herramienta externa se conecta sin una revisión con nombre. Esa revisión deja escrito qué datos del proyecto ve la herramienta. Con los tres servidores de hoy:

- **`dbhub`:** lee toda la base de desarrollo como `flowsync_ro`, incluidos los hashes de `users` y `auth_access_tokens`. No puede escribir: lo impiden el rol y `readonly = true` en `backend/database/dbhub.toml`.
- **`postman`:** recibe `docs/api/openapi.json` y lo que se le mande en las peticiones, con la clave de la persona (`POSTMAN_API_KEY`). Que no salgan correos reales ni claves lo comprueba hoy solo el texto de `backend-feature`. Ningún hook revisa las llamadas MCP.
- **`atlassian`:** ve y cambia los tickets de Jira a los que llega la persona que autoriza la conexión.

**Dónde se ejecuta.** Fuera del repositorio: configuración de administración. La aprobación de un servidor MCP se hace en la configuración de cada persona o en la que gestione la organización, y no queda constancia en el repositorio.

**Quién la revisa.** PENDIENTE

**Fecha de revisión.** 2027-01-01

## D. Cuánto consumo tiene cada equipo

**Qué decidimos.** El coste se lleva en cuatro partidas por equipo, sin importes hasta que haya una fuente para cada cifra. Hoy no hay ninguna pieza en el repositorio que limite ni mida el consumo. Lo único relacionado es `model: sonnet` en `adversarial-reviewer`, que elige un modelo pero no pone ningún límite.

| Partida | Importe | De dónde saldría la cifra |
|---|---|---|
| Asientos | PENDIENTE | Facturación del plan contratado: número de asientos asignados por equipo y precio por asiento. |
| Consumo medido | PENDIENTE | Informes de uso de la consola de administración, por espacio de trabajo o por clave. Para separarlo por equipo, cada equipo necesita su propio espacio o clave. |
| Formación | PENDIENTE | Coste de inscripción y horas de formación por persona, del registro de formación de la organización. |
| Tiempo de las personas | PENDIENTE | Horas dedicadas a configurar el agente, revisar lo que produce y rehacerlo, del registro de horas del equipo. Si no se registran por separado, hay que empezar a hacerlo. |

**Dónde se ejecuta.** Fuera del repositorio: configuración de administración.

**Quién la revisa.** PENDIENTE

**Fecha de revisión.** 2027-01-01

## Corrección hecha en `CLAUDE.md`

La revisión del 2026-12-02 encontró siete afirmaciones de `CLAUDE.md` que el estado del repositorio contradice. Se corrigió una sola, la de la línea 171 de las «Reglas de proceso». Decía que el documento OpenAPI «se construye en cada petición y no hay fichero que generar», cuando las líneas 47-48 del mismo archivo, `backend/commands/openapi_generate.ts` y el workflow `.github/workflows/openapi.yml` dicen que se escribe en `docs/api/openapi.json`, que está versionado y que el CI lo compara.

Se eligió esta y no otra por tres razones:

- Es la única en que **el propio `CLAUDE.md` se contradice**: un agente no puede saber cuál de las dos líneas seguir. Las demás comparan un texto viejo con el código, y basta mirar el código para salir de dudas.
- Está en una **regla de proceso que el agente aplica sin que nadie lo pida**, al cerrar cada commit que toque rutas, controladores, validadores o transformers. Las demás son descripciones del estado: la tabla de rutas, la lista de tests o el catálogo, que además se remite a `ls`.
- **Seguirla tiene un coste visible:** un agente que no regenere `docs/api/openapi.json` deja el PR en rojo en `openapi.yml`.

El cambio sustituye esa frase por la que dice dónde se escribe el documento y con qué comando; no toca nada más. Las otras seis siguen abiertas.

---

**Número que vigilamos:** la supervivencia del código del apartado 1 de [`linea-de-partida.md`](linea-de-partida.md) (líneas añadidas hasta un corte que siguen hoy según `git blame`, con fecha de autor). Se vuelve a medir cada 30 días con los mismos comandos, añadiendo como corte nuevo el último día del mes anterior; la próxima medición es el 2027-01-01.
