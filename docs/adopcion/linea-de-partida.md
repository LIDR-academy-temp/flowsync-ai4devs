# Línea de partida

Cifras sacadas **solo del historial de git local**, medidas el 2026-12-02 sobre el commit `9d5e57c004cac20c7870125c1786e68f039c6a40` (rama `adopcion-jb`). Este documento no dice si el proyecto va bien o mal: recoge qué se puede medir hoy, con qué muestra y qué invalidaría cada medida. Lo que no se puede calcular se deja sin calcular.

Condiciones comunes a todas las cifras:

- **Historia:** la del commit `9d5e57c` (no `--all`), sin commits de merge (`--no-merges`). En esa historia hay 99 commits que no son merges. Los 5 merges no tienen líneas atribuidas por `git blame` en las rutas medidas.
- **Rutas** (apartado 1): `backend/app`, `backend/database`, `backend/start` y `frontend/src`. En `9d5e57c` suman 91 ficheros y 6.590 líneas, sin binarios.
- **Shell:** los comandos son de `bash` (usan sustitución de procesos `<(...)`) y se lanzan desde la raíz del repositorio. macOS trae `git 2.50.1`.

## 1. Supervivencia del código

Pregunta: de las líneas que añadieron los commits fechados hasta el corte, ¿cuántas siguen hoy en esas rutas según `git blame`?

### Resultado (fecha de autor)

| Corte | Commits en la muestra | Líneas añadidas | Líneas que siguen | Proporción |
|---|---:|---:|---:|---:|
| 2026-07-31 | 3 | 2.096 | 1.671 | 79,7 % |
| 2026-08-31 | 13 | 4.139 | 3.676 | 88,8 % |

Muestra: los commits cuya fecha de autor es igual o anterior al corte y que tocan alguna de las cuatro rutas, y todas las líneas de esas rutas en `9d5e57c`.

**Líneas añadidas** (cambia `D` por el corte):

```bash
D=2026-07-31; git log 9d5e57c --no-merges --date=short --pretty=format:'@%ad' --numstat -- backend/app backend/database backend/start frontend/src | awk -v D=$D '/^@/{ok=(substr($0,2)<=D); if(ok)n++; next} ok && NF==3 && $1!="-"{s+=$1} END{print "commits="n" añadidas="s}'
```

**Líneas que siguen** (cambia `D` por el corte):

```bash
D=2026-07-31; awk 'NR==FNR{s[$1];next} !/^\t/ && length($1)==40 && $1~/^[0-9a-f]+$/ {t++; if($1 in s)v++} END{print "vivas="v" total="t}' <(git log 9d5e57c --no-merges --date=short --pretty='%H %ad' -- backend/app backend/database backend/start frontend/src | awk -v D=$D '$2<=D{print $1}') <(git ls-tree -r --name-only 9d5e57c -- backend/app backend/database backend/start frontend/src | while IFS= read -r f; do git blame --line-porcelain 9d5e57c -- "$f"; done)
```

El primer comando suma la columna de añadidas de `--numstat` (los binarios, marcados con `-`, no cuentan). El segundo saca los hashes de los commits hasta el corte y cuenta las líneas que `git blame` les atribuye en `9d5e57c`.

### Con la fecha del commit (committer date)

| Corte | Commits en la muestra | Líneas añadidas | Líneas que siguen | Proporción |
|---|---:|---:|---:|---:|
| 2026-07-31 | 1 | 876 | 464 | 53,0 % |
| 2026-08-31 | 13 | 4.139 | 3.676 | 88,8 % |

Comandos: los dos de arriba cambiando `%ad` por `%cd`.

```bash
D=2026-07-31; git log 9d5e57c --no-merges --date=short --pretty=format:'@%cd' --numstat -- backend/app backend/database backend/start frontend/src | awk -v D=$D '/^@/{ok=(substr($0,2)<=D); if(ok)n++; next} ok && NF==3 && $1!="-"{s+=$1} END{print "commits="n" añadidas="s}'
```

```bash
D=2026-07-31; awk 'NR==FNR{s[$1];next} !/^\t/ && length($1)==40 && $1~/^[0-9a-f]+$/ {t++; if($1 in s)v++} END{print "vivas="v" total="t}' <(git log 9d5e57c --no-merges --date=short --pretty='%H %cd' -- backend/app backend/database backend/start frontend/src | awk -v D=$D '$2<=D{print $1}') <(git ls-tree -r --name-only 9d5e57c -- backend/app backend/database backend/start frontend/src | while IFS= read -r f; do git blame --line-porcelain 9d5e57c -- "$f"; done)
```

**Sí sale otra cosa, en el corte de julio.** Ocho commits que tocan esas rutas tienen fecha de autor entre el 2026-07-25 y el 2026-08-18 y fecha de commit 2026-08-28 (los reescribió un rebase o un cherry-pick). Dos son de julio por autor (`6b255ec` y `ffcb0ec`, del 2026-07-25), así que con la fecha de commit salen del corte de julio: la muestra pasa de 3 commits a 1 y la proporción, del 79,7 % al 53,0 %. El único commit que queda es `c1975a1`, la base de arranque del proyecto. En el corte de agosto las dos fechas dan lo mismo, porque los ocho caen dentro de todos modos.

Para ver qué commits tienen fechas distintas:

```bash
git log 9d5e57c --no-merges --date=short --pretty='%h %ad %cd %s' -- backend/app backend/database backend/start frontend/src | awk '$2!=$3'
```

### Sensibilidad a cómo atribuye `git blame`

Con `git blame -w -M -C` (ignorar espacios en blanco y seguir líneas movidas o copiadas entre ficheros), en lugar de `git blame` a secas, y con la fecha de autor:

| Corte | Líneas que siguen | Proporción |
|---|---:|---:|
| 2026-07-31 | 1.701 de 2.096 | 81,2 % |
| 2026-08-31 | 3.745 de 4.139 | 90,5 % |

Comando: el de «líneas que siguen» cambiando `git blame --line-porcelain` por `git blame -w -M -C --line-porcelain`.

### Qué invalidaría estas cifras

- **El corte por fecha depende de qué fecha se elija.** Rebases y cherry-picks cambian la fecha de commit y no la de autor, y una fecha de autor se puede poner a mano. Ya ha pasado aquí (ver arriba).
- **Las «líneas añadidas» no son todas trabajo escrito ese mes.** De las 2.096 de julio, 876 son de `c1975a1`, el esqueleto de AdonisJS + React de arranque. `backend/database/schema.ts` es generado, y `frontend/src` incluye historias de Storybook y componentes que trae el CLI de shadcn.
- **Una línea modificada cuenta como borrada.** Un cambio de formato, un renombre de variable o un `prettier` sobre un fichero quita la línea al commit original y se la da al nuevo. La versión `-w -M -C` atenúa esto pero no lo elimina.
- **Un borrado no siempre es retrabajo.** Simplificar, quitar código muerto o mover a otro sitio fuera de las cuatro rutas también bajan la supervivencia.
- **La muestra es pequeña:** 3 y 13 commits. Un solo commit grande mueve la proporción.
- **Es la historia de una rama.** Otra rama (o `--all`) tiene otros commits y otro `HEAD`, y con ellos otras cifras.

## 2. Retrabajo aproximado

Proporción `fix / (feat + fix)` por mes, contando commits por el prefijo de Conventional Commits del mensaje (`feat:`, `feat(ámbito):`, `fix:`, `fix(ámbito):`, con `!` opcional) y por su fecha de autor. Se cuentan todos los commits de la historia, sin limitarlos a rutas.

| Mes | feat | fix | Muestra (feat + fix) | Commits del mes | fix / (feat + fix) |
|---|---:|---:|---:|---:|---:|
| 2026-07 | 1 | 3 | 4 | 16 | 75 % |
| 2026-08 | 3 | 2 | 5 | 32 | 40 % |
| 2026-09 | 0 | 0 | 0 | 13 | sin definir (0 / 0) |
| 2026-10 | 12 | 3 | 15 | 35 | 20 % |
| 2026-11 | 1 | 0 | 1 | 3 | 0 % |

```bash
git log 9d5e57c --no-merges --date=format:%Y-%m --pretty='%ad %s' | awk '{m=$1; s=substr($0,9)} s~/^feat(\([^)]*\))?!?:/{f[m]++} s~/^fix(\([^)]*\))?!?:/{x[m]++} {all[m]++} END{for(k in all) printf "%s feat=%d fix=%d total_mes=%d\n",k,f[k],x[k],all[k]}' | sort
```

Ningún mensaje empieza por `feat` o `fix` con otra forma (mayúsculas, sin dos puntos) que el patrón se deje fuera. Comprobación:

```bash
git log 9d5e57c --no-merges --pretty=%s | grep -iE '^(feat|fix)' | grep -vE '^(feat|fix)(\([^)]*\))?!?:'
```

### Qué invalidaría esta cifra

- **La muestra:** 25 de los 99 commits llevan `feat` o `fix`. La mayoría son `docs` (40) o `chore` (20). Hay meses con 0, 1, 4 o 5 commits en la muestra.
- **El prefijo lo elige quien escribe el mensaje.** No dice si un `fix` corrige algo que llegó a usarse o algo del mismo día antes de fusionar. Tampoco si corrige código: `775c1ff fix(setup)` cambia la configuración del formateador.
- **Un commit no tiene tamaño fijo.** `04940fc` es un único `feat` con la capability de tareas entera. Un squash al fusionar junta varios `fix` en un `feat`.
- **El `fix` y el `feat` que corrige pueden caer en meses distintos.** El cociente mensual no los empareja.
- **La fecha de autor se puede reescribir** (ver apartado 1).

## 3. Métricas DORA

Las cinco del informe DORA de 2024: frecuencia de despliegue, tiempo de entrega de cambios, tasa de fallo de cambios, tiempo de recuperación de un despliegue fallido y tasa de retrabajo. **Ninguna se puede calcular con lo que hay en este repositorio.** Las cinco se miden por **despliegue**, y git no guarda despliegues.

Lo que sí hay en el repositorio sobre despliegues: desde el 2026-10-28 (`3e05b34`, `1dcf86a`), `.github/workflows/ci.yml` dice que Railway espera a que el CI pase en cada push a `main` antes de desplegar la API (ajuste *Wait for CI* del servicio en la plataforma), y `.railway/railway.ts` declara la infraestructura. Ninguno de los dos deja un registro de cuándo se desplegó qué commit ni de si salió bien. Un push a `main` no es un despliegue: el CI puede fallar, y Railway puede fallar o tardar después.

| Métrica | ¿Se puede calcular aquí? | Qué falta | Quién tendría que empezar a guardarlo |
|---|---|---|---|
| Frecuencia de despliegue | No | Un registro por despliegue a producción: SHA, hora y resultado. | Quien mantiene `ci.yml` y el servicio de Railway. Por ejemplo, un paso del pipeline que cree un *deployment* de GitHub o un tag por cada despliegue que termina. Si Railway ya guarda ese historial, no está en el repositorio y habría que exportarlo. |
| Tiempo de entrega de cambios | No | La hora de despliegue de cada SHA, para restarle la hora de commit (o de fusión). Git solo tiene la segunda parte. | Los mismos: el registro de despliegues de la fila anterior, con el SHA. |
| Tasa de fallo de cambios | No | Qué despliegues causaron un fallo en producción (reversión, hotfix o incidencia) y un total de despliegues. `docs/incidencias/` tiene una incidencia (INC-0412), pero no la asocia a ningún despliegue. | Quien abre y cierra incidencias (soporte o guardia), anotando en cada una el despliegue que la causó. Para el denominador, el registro de despliegues. |
| Tiempo de recuperación de un despliegue fallido | No | La hora del despliegue fallido y la hora en que el servicio volvió a estar bien. INC-0412 tiene fecha de apertura (2026-10-01), está «sin reproducir» y no tiene hora de cierre ni despliegue asociado. | Quien gestiona las incidencias, guardando apertura, resolución y despliegue causante. La telemetría de OpenTelemetry descrita en `docs/slo/api.md` daría la hora de recuperación si se conserva y se consulta, pero no está en el repositorio. |
| Tasa de retrabajo | No | Qué despliegues fueron no planificados para corregir un fallo visible para las personas usuarias, sobre el total de despliegues. El cociente del apartado 2 cuenta commits por su prefijo, no despliegues: no es esta métrica. | Quien despliega, marcando cada despliegue como planificado o como corrección, sobre el mismo registro de despliegues. |
