# Decisiones de gobierno

Cuatro decisiones sobre cómo trabaja el agente en este proyecto. Cada una dice qué está decidido hoy, dónde se ejecuta, quién la revisa y cuándo se vuelve a mirar. Sale de la lectura de `CLAUDE.md`, `AGENTS.md` (enlace simbólico a `CLAUDE.md`), `.mcp.json` y `.claude/`, hecha el 2026-12-10.

En «Dónde se ejecuta» se distingue lo que **obliga** (una regla de permisos o un hook que bloquea aunque el modelo no quiera) de lo que **solo recomienda** (texto que el agente puede no seguir).

## A. Qué herramientas y agentes se aprueban

**Qué decidimos.** Están aprobados:

- Tres servidores MCP: `atlassian` (remoto), `dbhub` (versión fijada 1.4.0) y `postman` (versión fijada 2.13.0).
- Cinco subagentes, cada uno con su lista cerrada de herramientas: `adversarial-reviewer` (solo lectura), `implementer`, `test-writer`, `story-writer` y `ui-implementer`.
- Las skills del proyecto; `backend-feature` y `frontend-feature` son el procedimiento para cualquier tarea de backend o pieza de interfaz.

No está decidido cómo entra una herramienta nueva en esta lista: hoy basta con editar `.mcp.json`.

**Dónde se ejecuta.**

- Obliga: `.mcp.json` (qué servidores existen para el agente) y la línea `tools:` de cada archivo de `.claude/agents/` (qué puede usar cada subagente).
- Solo recomienda: `CLAUDE.md`, sección «Reglas de proceso» (usar las dos skills y sus subagentes es texto).

**Quién la revisa.** PENDIENTE

**Fecha de revisión.** 2027-01-09

## B. Qué puede hacer un agente sin preguntar

**Qué decidimos.** La frontera está entre lo que se deshace y lo que no:

- **Sin preguntar se puede:** leer, editar en una rama de trabajo y ejecutar los tests.
- **No se puede:** publicar, desplegar, empujar a un remoto ni instalar dependencias nuevas.

Además, ya estaba decidido y se mantiene: el agente no abre ni edita `backups/`, no hace un commit que lleve claves, correos reales o un `.env`, y no ejecuta órdenes que borren datos de la base.

**Dónde se ejecuta.**

- Obliga: `.claude/settings.json`. Hoy sus reglas `deny` cubren `backups/`, y sus dos hooks `PreToolUse` (`.claude/hooks/datos-que-no-salen.sh` y `.claude/hooks/sin-borrar-datos.sh`) cubren los commits con datos y el borrado.
- Solo recomienda, hoy: la parte de publicar, desplegar, empujar e instalar. No hay ninguna regla que lo bloquee y tampoco está escrito en `CLAUDE.md`: hoy solo lo dice esta página. Pasa a obligar cuando se añadan a `.claude/settings.json` las reglas `deny` de `git push`, `npm publish`, `npm install` y `node ace add`.
- Hay texto del proyecto que hoy dice lo contrario de esta frontera y que el agente puede seguir: `CLAUDE.md` («Reglas de proceso») y `.claude/skills/frontend-feature/SKILL.md` piden abrir el pull request con `gh pr create`, y `.claude/agents/ui-implementer.md` trae componentes con `npx shadcn@latest add`, que instala dependencias.

**Quién la revisa.** PENDIENTE

**Fecha de revisión.** 2027-01-09

## C. Quién revisa una herramienta externa antes de conectarla, y qué datos ve

**Qué decidimos.**

- **Quién la revisa antes de conectarla:** hoy no está decidido. Ninguna pieza de la configuración nombra una persona, un rol ni un paso de revisión previo a conectar un servidor MCP.
- **Qué datos ve:** está decidido solo para una herramienta. `dbhub` entra a la base de desarrollo con el rol de solo lectura `flowsync_ro`; ese rol lee todo lo que haya en ella, por eso no se restauran ahí datos reales y la copia de producción se carga seudonimizada. `backups/` queda fuera del alcance del agente.
- Para `atlassian` y `postman` no hay ningún límite escrito sobre qué datos reciben. La skill `backend-feature` sube `docs/api/openapi.json` a Postman y solo pide revisar antes que no lleve correos reales ni claves.

**Dónde se ejecuta.**

- Obliga: `backend/database/dbhub.toml` (`readonly = true` y usuario `flowsync_ro`) y `.claude/settings.json` (reglas `deny` sobre `backups/`).
- Solo recomienda: `CLAUDE.md` (no restaurar datos reales en la base de desarrollo), `.claude/skills/backend-feature/SKILL.md` (revisar el documento antes de subirlo a Postman) y `.claude/skills/analisis-de-amenazas/SKILL.md` (revisa el harness, incluido `.mcp.json`, pero solo cuando alguien lo pide y sin decir quién).
- La revisión previa a conectar: fuera del repositorio: configuración de administración.

**Quién la revisa.** PENDIENTE

**Fecha de revisión.** 2027-01-09

## D. Cuánto consumo tiene cada equipo

**Qué decidimos.** Hoy no está decidido. Ninguna pieza de la configuración fija un presupuesto, un tope de gasto ni un límite por equipo. Lo único que toca el coste es que el subagente `adversarial-reviewer` declara un modelo concreto (`.claude/agents/adversarial-reviewer.md`), y eso no es un presupuesto.

Las cuatro partidas que habría que decidir, sin importes:

| Partida | Importe | De dónde saldría la cifra |
|---|---|---|
| Asientos | PENDIENTE | Del contrato o plan con el proveedor: número de personas con licencia por el precio de cada asiento. |
| Consumo medido | PENDIENTE | Del panel de uso o la factura del proveedor, repartido por equipo. |
| Formación | PENDIENTE | Del plan de formación: horas de curso por persona y su coste. |
| Tiempo de las personas | PENDIENTE | Del registro de horas del equipo: las dedicadas a revisar lo que produce el agente y a mantener su configuración. |

**Dónde se ejecuta.** fuera del repositorio: configuración de administración

**Quién la revisa.** PENDIENTE

**Fecha de revisión.** 2027-01-09

---

**Número que vigilamos:** la supervivencia del código, medida en [`linea-de-partida.md`](linea-de-partida.md) (apartado 1): proporción de las líneas añadidas hasta cada fecha de corte que siguen en HEAD según `git blame`. Se vuelve a medir cada 30 días, con los mismos comandos y las mismas carpetas, en cada fecha de revisión; la próxima es el 2027-01-09.

## Nota: la contradicción corregida en `CLAUDE.md`

Se corrigió una sola, en «Reglas de proceso»: la regla decía que el documento OpenAPI «se construye en cada petición y no hay fichero que generar», y ahora dice que el documento es `docs/api/openapi.json` y se regenera con `npm run openapi:generate`.

Por qué esa y no otra:

- Es una orden sobre qué entra en el commit, no una descripción. Las demás contradicciones son inventarios desactualizados (rutas, tests, catálogo) que el agente corrige solo en cuanto abre el archivo o lista la carpeta.
- Se contradecía dentro del mismo `CLAUDE.md`, cuya sección de comandos ya decía que `openapi:generate` escribe ese fichero y que `openapi:check` lo compara.
- Chocaba con las piezas que el propio `CLAUDE.md` manda usar: `.claude/skills/backend-feature/SKILL.md` y `.claude/agents/implementer.md` exigen regenerar el documento y pasar `openapi:check`.
- El error no se ve al cometerlo: un agente que siguiera la regla cerraría un cambio de rutas sin regenerar el documento, y solo aparecería al ejecutar `openapi:check`.

Las otras contradicciones encontradas se dejan como están.
