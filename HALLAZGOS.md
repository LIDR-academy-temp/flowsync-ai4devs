# Hallazgos — Módulo 13, Parte C

Rama `pipeline-jfc`, base `82f61e65038709ff10972ade00e19236fdb4c99a`. Los commits de la rama son
`2c733ef` (imagen y targets), `d3cb811` (corrección de permisos de la imagen), `92219a4` (`ci.yml`,
`make ci-lint` y el hook) y `22eb51b` (corrección de `make ci-lint`).

Cada afirmación lleva su origen:

- **[Observado]**: medido al ejecutar algo (códigos de salida, tamaños, salida literal).
- **[Código]**: leído en el repositorio, pero no ejecutado para comprobarlo.
- **[Inferencia]**: deducción mía que ningún dato confirma de forma directa.

Contexto del entorno local: para no chocar con los entornos de M11 y M12, las bases locales usaron los
puertos **54430/54431** y la API en contenedor el **3335**. `make test` se ejecutó con `backend/.env.test`
adaptado a esos puertos solo durante la prueba, y después se dejó como estaba. Ese cambio no está en
ningún commit. El CI usa los puertos oficiales del repositorio: **54410/54411** (`compose.yaml`) y
**3333**.

Línea base antes de tocar nada [Observado]: en la base, la suite del backend sale con código `0` y
`Tests 69 passed (69)`. Esa es la única ejecución de tests de la que hay dato. No tengo ninguna medición
de `make test` sobre `HEAD`. Que siga en verde es una inferencia, porque la rama no toca código de
`backend/app` ni los tests.

---

## 1. Tamaño real de la imagen y qué hubo que declarar en el Dockerfile

**Tamaño [Observado]** (`flowsync-api:local`, inspección con código `0`):

| Imagen | Bytes | MB (10⁶) | MiB (2²⁰) |
|---|---:|---:|---:|
| Primera (`2c733ef`, sin la corrección) | 81 458 387 | 81,46 MB | 77,68 MiB |
| Final (`d3cb811`, con la corrección) | 81 457 980 | 81,46 MB | 77,68 MiB |

La final pesa 407 bytes menos. Supongo que se debe al cambio de permisos de los ficheros de `build/`
[Inferencia], pero en la práctica es el mismo tamaño. No he medido qué capa aporta cuánto.

**Qué declara el Dockerfile** (`backend/Dockerfile`) [Código]:

- Hay dos etapas sobre `node:24-alpine`:
  - `build`: `COPY package.json package-lock.json`, luego `npm ci` con todas las dependencias, `COPY .` y
    `npm run build`.
  - `runtime`: copia solo `/app/build`, ejecuta `npm ci --omit=dev` y `npm cache clean --force`, y
    arranca con `USER node`, `EXPOSE 3333` y `CMD ["node", "bin/server.js"]`.
- No declara **ningún `ENV` con valor**. `NODE_ENV`, `APP_KEY`, la base de datos, `HOST` y `PORT` se
  pasan al arrancar el contenedor (`--env-file` y `-e` en `make image-run`).
- `backend/.dockerignore` deja fuera `node_modules`, `build`, `tmp` y cualquier `.env` o `.env.*`,
  incluido `.env.example`.
- `make image-run` fuerza `-e NODE_ENV=production`. El comentario del Makefile explica que en
  `development` el manejador de errores carga `youch`, que es una dependencia de desarrollo y no está en
  la imagen. Esto lo he leído en el código. No consta que se haya probado arrancando en `development`.

**Corrección (`d3cb811`)**:

- [Observado] Con la primera imagen, `docker build` salió con `0`. `docker run` sin variables salió con
  `1`. `make image-run` salió con **`2`** (el orquestador lo registró como `configured: false`).
- [Observado] Con la imagen final: build `0`, run sin variables `1` y **`make image-run` `0`**
  (`configured: true`).
- [Código] El mensaje de `d3cb811` dice que, con un clon hecho con `umask 077`, `COPY` conserva el modo
  `600` y el proceso (usuario `node`, uid 1000) no puede leer `/app/package.json`. La corrección añade
  `&& chmod -R a+rX build` en la etapa `build`: los ficheros quedan legibles y no escribibles, y siguen
  siendo de root.
- [Inferencia] Que el `2` de la primera ejecución lo causaran **solo** esos permisos no está aislado en
  los datos. Entre los dos intentos también cambió `configured`, así que la configuración del entorno
  pudo influir. El `2` es el código con el que `make` sale cuando falla una receta, no el del contenedor.

## 2. Arranque sin variables: mensaje literal y variables reclamadas

**Mensaje literal completo** de `docker run` de la imagen sin ninguna configuración [Observado, código
de salida `1` en las dos imágenes]. Se copia tal cual se capturó, incluidos los restos de las secuencias
de color ANSI, a las que les falta el carácter `ESC`:

```text
[31mℹ EnvValidationException: Validation failed for one or more environment variables[39m

[34m◉[39m [2m[3m- Missing environment variable "NODE_ENV"
- Missing environment variable "PORT"
- Missing environment variable "HOST"
- Missing environment variable "LOG_LEVEL"
- Missing environment variable "APP_KEY"
- Missing environment variable "APP_URL"
- Missing environment variable "SESSION_DRIVER"
- Missing environment variable "DB_HOST"
- Missing environment variable "DB_PORT"
- Missing environment variable "DB_USER"
- Missing environment variable "DB_PASSWORD"
- Missing environment variable "DB_DATABASE"[22m[23m

 ⁃ at new EnvValidator [33m(node_modules/@adonisjs/env/build/index.js:127:17)[39m
 ⁃ at Env.rules [33m(node_modules/@adonisjs/env/build/index.js:221:10)[39m
 ⁃ at Env.create [33m(node_modules/@adonisjs/env/build/index.js:205:23)[39m
 ⁃ [33m(async file://start/env.js:2:16)[39m
```

**Reclama 12 variables** [Observado]. Salen todas de golpe, no solo la primera, y antes de cualquier
intento de conectar con la base. El orden es el mismo en que las declara `backend/start/env.ts` [Código].

Clasificación según el tipo que les da `backend/start/env.ts` [Código]:

| Variable | Tipo en `env.ts` | Clase |
|---|---|---|
| `APP_KEY` | `Env.schema.secret()` | **secreto** |
| `DB_PASSWORD` | `Env.schema.secret()` | **secreto** |
| `NODE_ENV` | `enum(development, production, test)` | configuración |
| `PORT` | `number()` | configuración |
| `HOST` | `string({ format: 'host' })` | configuración |
| `LOG_LEVEL` | `string()` | configuración |
| `APP_URL` | `string({ format: 'url', tld: false })` | configuración |
| `SESSION_DRIVER` | `enum(cookie, memory, database)` | configuración |
| `DB_HOST` | `string()` | configuración |
| `DB_PORT` | `number()` | configuración |
| `DB_USER` | `string()` | configuración |
| `DB_DATABASE` | `string()` | configuración |

Total: **2 secretos y 10 de configuración**. `DB_USER` cuenta como configuración porque así la tipa
`env.ts`; si se trata como dato sensible es una decisión aparte que el esquema no recoge.

En el entorno local hay **14** nombres de variable [Observado, solo nombres]. Los dos que el arranque
**no** reclama no están en el esquema de `env.ts` [Código]:

- `DB_RO_PASSWORD`: por su naturaleza es un secreto, pero solo la lee el Makefile (`make db-readonly`)
  y la API no la necesita.
- `TZ`: el `ci.yml` la fija a `UTC` en el trabajo `test`. La imagen arranca sin ella.

## 3. Qué NO comprueba el pipeline y qué queda sin comprobar

Lo que comprueba y lo que no cada trabajo de `.github/workflows/ci.yml` está sacado de leer el código
[Código]. **Ninguno de los cinco se ha ejecutado en GitHub.** No se ha hecho push ni se ha abierto un PR.
Los workflows que ya había (`chromatic.yml`, `openapi.yml` y `revisor.yml`) se mantienen.

- **`test`** ejecuta `make test` y nada más.
  - No comprueba el frontend, el lint, el typecheck, el contrato OpenAPI (eso lo hace `openapi.yml`),
    Storybook ni el e2e.
  - No comprueba que la imagen arranque ni nada que use datos reales.
  - La base no viene de un `services:` en el 54411, como pide el enunciado, sino del `db-test` que
    levanta `compose.yaml` a través de `make db-up`. Es una desviación declarada en el comentario del
    trabajo: según ese comentario, un servicio propio chocaría en el puerto. Esto último no lo he
    comprobado en un runner [Inferencia].
  - En CI se usa el `.env.test` del repositorio sin tocar, con los puertos oficiales. Localmente se pasó
    con uno adaptado, así que la ejecución local **no es** idéntica a la de CI.
- **`image`** solo ejecuta `make image` (`docker build`).
  - No arranca el contenedor, no le pasa variables, no comprueba que responda en el 3333 ni que conecte
    con una base.
  - No publica la imagen, no limita su tamaño y no busca vulnerabilidades.
  - El arranque solo se ha comprobado en local con `make image-run` (ver el punto 1).
- **`lint-workflows`** ejecuta `make ci-lint` (actionlint 1.7.12 en Docker).
  - Valida sintaxis, expresiones y los `run:` con shellcheck.
  - No comprueba que un trabajo haga lo que dice su comentario, que exista un secreto, que una acción de
    terceros haga lo que promete, ni nada fuera de `.github/workflows/` (Makefile, Dockerfile, hooks).
- **`infra-plan`** solo se lanza en PRs internos contra la rama por defecto, y solo actúa si el PR toca
  `.railway/`.
  - [Observado] `.railway/` no existe en el repositorio, así que hoy los pasos del plan se saltarían
    siempre [Inferencia].
  - No se ha comprobado que `RAILWAY_TOKEN` exista ni lo que hace la acción `railwayapp/config`. Lo que se
    sabe de ella sale de leer su `action.yml`, según el comentario del workflow.
- **`infra-apply`** solo se lanza con un PR ya fusionado que toque `.railway/`.
  - Aplica el último plan generado para ese commit. No garantiza que una persona lo haya revisado: eso
    depende de la protección de la rama, que no se ha comprobado.
  - Tampoco se ha comprobado que falle si el entorno cambió desde el plan (el bloqueo por etag que
    describe el README de la acción). Nunca se ha ejecutado.

**Límites de actionlint**:

- [Observado] La primera vez, `make ci-lint` salió con **`2`** (el código de `make`).
- [Código] El commit `22eb51b` explica que actionlint (uid 405 en su imagen) no podía leer un clon con
  permisos `700` y salía con «no project was found», código 3, **sin validar nada**. Es decir, un fallo
  que no indica ningún error en los workflows.
- La corrección le pasa `--user "$(id -u):$(id -g)"`. [Observado] Después, `make ci-lint` sale con
  **`0`** sobre los cuatro workflows.
- Aun así, sigue siendo un análisis estático: no sabe de secretos, de la protección de ramas, del runner
  real ni del comportamiento de las acciones fijadas por SHA.
- Que esos SHA sean los de las etiquetas que dicen los comentarios no lo he vuelto a comprobar.

**Límites del hook `.claude/hooks/workflow-valido.sh`**:

- [Observado] Lanzado a mano sale con `0` con un fichero de `.github/workflows/` y también con `0` con
  otro fichero, porque ese lo ignora.
- **No se ha observado la rama del aviso** (salida `2` con diagnóstico): solo se ha visto la del caso
  limpio.
- [Código] Avisa pero no bloquea: es `PostToolUse` y el fichero ya está escrito.
- Solo salta con `Write|Edit` hechos por Claude. No ve cambios hechos con el editor, con `sed` o con
  `git`.
- Solo mira `.github/workflows/`, pero valida todos los workflows a la vez.
- Sin Docker no valida nada: avisa con `2`.

**Lo que queda sin comprobar en remoto**:

- Que GitHub acepte el workflow y que los SHA de `actions/checkout` v7.0.1, `actions/setup-node` v7.2.0
  y `railwayapp/config` v1.2.0 se resuelvan.
- Que `docker compose up --wait` funcione en `ubuntu-latest`.
- Que el recuento de Japa aparezca en el resumen del trabajo.
- Que la concurrencia se comporte como describen sus comentarios.

Nada de eso se dará por bueno hasta ver una ejecución real.

**Infraestructura**: no se ha aplicado ni planificado nada. No hay `.railway/`, no se ha ejecutado ningún
comando de Railway y no hay ningún token configurado por mi parte. Los trabajos `infra-plan` e
`infra-apply` están escritos pero nunca se han ejecutado: desplegar queda fuera del alcance de este
ejercicio.
