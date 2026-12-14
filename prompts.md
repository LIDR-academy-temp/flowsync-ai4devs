# Prompts — Módulo 13

---

## Prompt 1 — 02-parte-a

**Modelo:** claude-opus-5-5

**Herramienta:** Claude Code (CLI)

```
Escribe la imagen de la API de backend/ y déjala invocable desde el Makefile de la raíz, para la Parte A del Módulo 13. Un backend/Dockerfile MULTIETAPA: etapa de construcción con Node 24, npm ci con todas las dependencias y npm run build (AdonisJS genera build/); etapa final con imagen Node 24 pequeña, copia solo build/ e instala allí solo dependencias de producción con npm ci --omit=dev. No deben viajar el código fuente TypeScript ni las dependencias de desarrollo ni ningún .env. Usuario sin privilegios, EXPOSE 3333, arranque node bin/server.js. No pongas ninguna variable de entorno con valor en el Dockerfile: configuración en tiempo de ejecución. backend/.dockerignore excluye node_modules, build, tmp y cualquier .env. Añade en Makefile los targets image (flowsync-api:local), image-run (contenedor flowsync-api-local, IMAGE_PORT por defecto 3334, publicar sobre 3333, backend/.env como env-file y HOST=0.0.0.0, DB_HOST=host.docker.internal, APP_URL=http://localhost:$(IMAGE_PORT); espera dos segundos y curl -s a /) e image-stop (para y retira el contenedor), con comentarios ## y .PHONY. Para la ejecución local, publica solo en loopback, y respeta DB_PORT del env-file para permitir bases aisladas. Si hace falta, contempla host-gateway de Docker sin exponer la base públicamente. Solo escribe estos tres archivos y cierra el cambio en pipeline-jfc; no construyas ni arranques la imagen todavía, no hagas push ni PR. No es una feature de backend: no uses backend-feature. No leas backups ni secretos. Si aparece una duda no esencial, resuélvela con estas restricciones y continúa.
```

---

## Prompt 2 — 04-correccion-imagen

**Modelo:** claude-opus-5-5

**Herramienta:** Claude Code (CLI)

```
La primera prueba de la imagen del Módulo 13 no completó todos los criterios. El orquestador guardó el resultado real: {"build": 0, "run_without_env": 1, "configured": false, "size_bytes": 81458387, "inspection": 0, "image_run_make": 2}. Revisa solamente los logs pertinentes en ~/AI4Devs/evidencias-m13/ (image-build.log (revisa localmente, no reproduzcas secretos), image-sin-variables.log (revisa localmente, no reproduzcas secretos), image-inspeccion.log (revisa localmente, no reproduzcas secretos), image-run.log (revisa localmente, no reproduzcas secretos)). Diagnostica y aplica UNA corrección a Dockerfile, .dockerignore o targets image del Makefile, sin cambiar backend, ni secretos, ni otros módulos; no abras backups ni reproduzcas valores de .env. No ejecutes docker build, docker run ni make image: el orquestador repetirá las pruebas. Si el problema es externo y no se puede corregir sin alterar el alcance, explícalo sin inventar resultados. No hagas push ni PR.
```

---

## Prompt 3 — 06-parte-b

**Modelo:** claude-opus-5-5

**Herramienta:** Claude Code (CLI)

```
Implementa la Parte B del ejercicio oficial del Módulo 13 (README.md): .github/workflows/ci.yml y make ci-lint. Lee openapi.yml, revisor.yml y chromatic.yml si existe; conserva esos archivos. Cinco trabajos: test, image, lint-workflows, infra-plan, infra-apply. test instala backend con npm ci y ejecuta EXACTAMENTE make test; el Makefile ya ejecuta migrate: db-up y Docker Compose arranca db y db-test, así que NO declares services de PostgreSQL: evitarás la colisión del puerto 54411. En CI configura las variables necesarias como en openapi.yml, incluyendo los datos ficticios de desarrollo y prueba, sin forzar DB_PORT global que rompería la separación; crea backend/.env desde ejemplo y genera/configura clave ficticia solo en tiempo de ejecución si es necesario. No uses una clave real. Recoge salida real de tests, usa pipefail al tee y publica el recuento de tests en GITHUB_STEP_SUMMARY incluso si falla, sin confundir ausencia de recuento con cero. image ejecuta make image y deja por escrito que construir no prueba arranque. lint-workflows ejecuta make ci-lint, cuya receta usa rhysd/actionlint:1.7.12 con bind mount de raíz y -color, sin instalarlo. Los tres trabajos anteriores en paralelo; CI en push y pull_request, evitando correrlos innecesariamente en PR cerrado. infra-plan solo para PR interno abierto/actualizado que modifique .railway/**; infra-apply solo PR interno fusionado que modifique .railway/**, nunca PR cerrado sin merge. No uses pull_request_target ni ejecutes código no confiable con secretos. Puedes detectar rutas con gh api pulls/.../files --paginate dentro de los jobs de infraestructura después del guard de origen, y condicionar los pasos plan/apply; así se mantienen exactamente cinco jobs y CI general no tiene filtro de rutas. Permisos mínimos por trabajo, token RAILWAY_TOKEN referenciado solo allí, y acción oficial railwayapp/config v1.2.0 con command plan/apply y parámetros oficiales verificados por su action.yml y README reales. Verifica el manejo de plan previamente revisado según la acción; no afirmes que apply usa un plan revisado si no puedes demostrarlo. No despliegues, no crees .railway ni cuenta, no ejecutes plan/apply. Resuelve SHA de cada acción nueva mediante gh api repos/<owner>/<repo>/git/ref/tags/<tag>, sigue tag anotado hasta commit; fija SHA completo con comentario de versión. Usa concurrencia para cancelar ejecuciones obsoletas de push sin cancelar un apply en curso. Además, como en los materiales del mentor, crea .claude/hooks/workflow-valido.sh PostToolUse para Write|Edit, inspirado en color-con-nombre.sh; únicamente para .github/workflows/, ejecuta make ci-lint, si falla avisa con archivo y diagnóstico por stderr y exit 2 (PostToolUse no impide la edición); registra junto a los hooks existentes sin modificar sus protecciones. El hook debe ser ejecutable. No edites AGENTS.md, otros workflows o backend. El orquestador ejecutará make ci-lint después; no lo ejecutes ahora ni hagas push ni PR. Si hay discrepancias con README, documenta por qué la receta real del Makefile requiere no duplicar PostgreSQL. Continúa sin preguntas salvo bloqueo imprescindible.
```

---

## Prompt 4 — 08-correccion-ci

**Modelo:** claude-opus-5-5

**Herramienta:** Claude Code (CLI)

```
make ci-lint ha fallado en la primera ejecución. Lee ~/AI4Devs/evidencias-m13/ci-lint-inicial.log y corrige una sola vez los problemas de los archivos de este ejercicio (ci.yml, target ci-lint y hook/registro si corresponde). Conserva los cinco trabajos, los SHA verificados, los permisos y las reglas de seguridad; no edites workflows preexistentes. Si el fallo es de un workflow previo, no lo ocultes ni lo cambies. No despliegues ni hagas push o PR. El orquestador volverá a ejecutar make ci-lint.
```

---

## Prompt 5 — 10-hallazgos

**Modelo:** claude-opus-5-5

**Herramienta:** Claude Code (CLI)

```
Escribe exclusivamente HALLAZGOS.md de la Parte C del ejercicio oficial del Módulo 13, con tres puntos concretos: 1 tamaño real de la imagen (bytes y MB/MiB indicando unidad) y qué hubo que declarar en el Dockerfile, incluido cualquier corrección; 2 mensaje literal completo del arranque sin variables, lista y número de variables reclamadas, clasificadas entre secreto y configuración según start/env.ts; 3 qué NO comprueba cada uno de los cinco jobs del pipeline, límites de actionlint y del hook y estado remoto todavía no comprobado, infraestructura no aplicada ni planificada porque queda fuera del ejercicio. Distingue resultado observado, lectura de código e inferencia. No inventes éxito. El entorno local usó puertos 54430/54431 y 3335 para no interferir con M11/M12; make test se ejecutó con .env.test temporalmente adaptado y restaurado; CI usa los puertos oficiales. No incluyas valores de secretos, correos reales ni .env, no abras backups, no cambies otros archivos. No hagas push ni PR. Datos medidos por el orquestador:
{
  "base": "82f61e65038709ff10972ade00e19236fdb4c99a",
  "variables_locales_solo_nombres": [
    "APP_KEY",
    "APP_URL",
    "DB_DATABASE",
    "DB_HOST",
    "DB_PASSWORD",
    "DB_PORT",
    "DB_RO_PASSWORD",
    "DB_USER",
    "HOST",
    "LOG_LEVEL",
    "NODE_ENV",
    "PORT",
    "SESSION_DRIVER",
    "TZ"
  ],
  "workflows_iniciales": [
    "chromatic.yml",
    "openapi.yml",
    "revisor.yml"
  ],
  "imagen_primera": {
    "build": 0,
    "run_without_env": 1,
    "configured": false,
    "size_bytes": 81458387,
    "inspection": 0,
    "image_run_make": 2
  },
  "imagen_final": {
    "build": 0,
    "run_without_env": 1,
    "configured": true,
    "size_bytes": 81457980,
    "inspection": 0,
    "image_run_make": 0
  },
  "baseline_backend_codigo": 0,
  "baseline_resumen": " PASSED \nTests  69 passed (69)\n Time  5s",
  "lint_primero": 2,
  "lint_final": 0,
  "hook_directo_workflow": 0,
  "hook_directo_otro": 0
}
Mensaje literal de docker run sin configuración:

[31mℹ EnvValidationException: Validation failed for one or more environment variables[39m

[34m◉[39m [2m[3m- Missing environment variable "NODE_ENV"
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
- Missing environment variable "DB_DATABASE"[22m[23m

 ⁃ at new EnvValidator [33m(node_modules/@adonisjs/env/build/index.js:127:17)[39m
 ⁃ at Env.rules [33m(node_modules/@adonisjs/env/build/index.js:221:10)[39m
 ⁃ at Env.create [33m(node_modules/@adonisjs/env/build/index.js:205:23)[39m
 ⁃ [33m(async file://start/env.js:2:16)[39m


```
