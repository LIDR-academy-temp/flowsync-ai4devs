# Línea de partida

Cifras sacadas **solo del historial de git local**, en la rama `adopcion-afc` tal como estaba el 2026-12-02 (`HEAD` = `9d5e57c`, 104 commits, fechas de autor del 2026-07-13 al 2026-11-25, árbol de trabajo limpio). Todos los comandos se lanzaron desde la raíz del repositorio. Este documento no dice si el proyecto va bien o mal: recoge lo que el historial permite calcular y señala lo que no.

Los «directorios medidos» son siempre los mismos cuatro: `backend/app`, `backend/database`, `backend/start` y `frontend/src`.

## 1. Supervivencia del código

**Qué se mide.** Para cada fecha de corte, (a) las líneas que añadieron los commits con fecha de autor igual o anterior al corte en los directorios medidos, y (b) cuántas líneas del árbol actual (`HEAD`) atribuye `git blame` a un commit con fecha de autor igual o anterior al corte. La proporción es (b) / (a).

| Corte | Líneas añadidas (a) | Commits en la muestra | Líneas que siguen hoy (b) | Proporción |
|---|---|---|---|---|
| 2026-07-31 | 2096 | 3 | 1671 | 79,7 % |
| 2026-08-31 | 4139 | 13 | 3676 | 88,8 % |

Universo del blame: 91 ficheros rastreados en los directorios medidos, 6590 líneas en total en `HEAD`, ningún binario (el único que hubo, `frontend/src/assets/hero.png`, ya no está en el árbol).

**Comando de (a)**, cambiando `CUT` por la fecha de corte:

```bash
git log --no-merges --format='COMMIT %ad %h' --date=short --numstat HEAD -- backend/app backend/database backend/start frontend/src \
  | awk -v cut=CUT '/^COMMIT/{ok=($2<=cut); if(ok) c[$3]=1; next} ok && NF==3 && $1!="-"{a+=$1} END{n=0; for(k in c) n++; print cut, "added", a+0, "commits", n}'
```

**Comando de (b)**: un `git blame --line-porcelain` por fichero, guardando la fecha de autor y la de committer de cada línea, y después un recuento contra el corte (fin de día UTC):

```bash
git ls-files backend/app backend/database backend/start frontend/src > files.txt
while read -r f; do
  git blame --line-porcelain HEAD -- "$f" | awk '/^author-time /{a=$2} /^committer-time /{c=$2} /^\t/{print a, c}'
done < files.txt > blame.txt
cut=$(date -u -d "CUT 23:59:59" +%s)
awk -v cut="$cut" '{ if($1<=cut) a++; if($2<=cut) c++ } END{print "author", a+0, "committer", c+0}' blame.txt
```

**Comprobación con la fecha del commit en lugar de la de autor.** Se repitieron los dos comandos con `%cd` y `committer-time`:

| Corte | Líneas añadidas (a) | Commits en la muestra | Líneas que siguen hoy (b) | Proporción |
|---|---|---|---|---|
| 2026-07-31 | 876 | 1 | 464 | 53,0 % |
| 2026-08-31 | 4139 | 13 | 3676 | 88,8 % |

El corte de julio **sí cambia**: 19 commits tienen fecha de autor distinta de la de commit, y 17 de ellos (todos los de julio salvo el inicial `c1975a1`, más los de agosto hasta el día 19) llevan fecha de commit 2026-08-28, es decir, se reescribieron ese día (rebase o cherry-pick). Con la fecha de commit, «julio» se queda solo con el commit base `c1975a1`. El corte de agosto no cambia porque toda la reescritura cayó antes del 31 de agosto. Comando:

```bash
git log --format='%h %ad %cd %s' --date=short HEAD | awk '$2!=$3'
```

No hay ningún commit con fecha de autor o de commit entre el 30 de julio y el 2 de agosto ni entre el 30 de agosto y el 2 de septiembre, así que la zona horaria del corte no afecta a ninguna cifra:

```bash
git log --format='%h %ai | %ci' HEAD | grep -E '2026-0(7-3[01]|8-0[12]|8-3[01]|9-0[12])'   # vacío
```

**Qué invalidaría estas cifras.**

- `git blame` atribuye cada línea al **último** commit que la tocó. Una línea escrita en julio y retocada en octubre cuenta como «no sobrevive», aunque el contenido sea casi el mismo. Un reformateo masivo (Prettier, cambio de comillas) hundiría la proporción sin que se perdiera código. El blame se lanzó sin `-M` ni `-C`, así que una línea movida de fichero también cuenta como no superviviente.
- (a) suma solo líneas añadidas según `--numstat`, sin restar borradas, y excluye merges (sin `-m`, `git log` no muestra diff de los merges) y binarios. El único merge que toca los directorios medidos es de octubre y queda fuera de los dos cortes.
- `backend/database/schema.ts` es un fichero generado y entra en los directorios medidos: sus regeneraciones cuentan como líneas añadidas y como líneas que sobreviven o dejan de sobrevivir.
- Cualquier rebase, squash o amend posterior cambia las fechas de autor y de commit y, con ellas, las dos tablas. Ya ha pasado una vez (2026-08-28), y es la razón de que la fecha de commit dé otro resultado para julio.
- La muestra de julio son 3 commits de dos autores. Con tan pocos commits, un solo commit grande domina la cifra.
- Las líneas de ficheros borrados después del corte no aparecen en (b), aunque sí en (a). Es parte de lo que se mide, pero conviene saberlo.

## 2. Retrabajo aproximado

**Qué se mide.** Commits cuyo asunto empieza por `fix` sobre los que empiezan por `feat` o `fix` (prefijo Conventional Commits, con o sin ámbito y con o sin `!`), mes a mes por fecha de autor.

| Mes | feat | fix | feat + fix | fix / (feat + fix) |
|---|---|---|---|---|
| 2026-07 | 1 | 3 | 4 | 75,0 % |
| 2026-08 | 3 | 2 | 5 | 40,0 % |
| 2026-09 | 0 | 0 | 0 | no calculable |
| 2026-10 | 12 | 3 | 15 | 20,0 % |
| 2026-11 | 1 | 0 | 1 | 0,0 % |

Muestra total: 25 commits de tipo `feat` o `fix` sobre 104. Comando:

```bash
git log --format='%ad %s' --date=format:'%Y-%m' HEAD \
  | awk '{m=$1; $1=""; s=substr($0,2); if(s ~ /^feat(\([^)]*\))?!?:/) f[m]++; else if (s ~ /^fix(\([^)]*\))?!?:/) x[m]++; months[m]=1} END{for(k in months) print k, "feat", f[k]+0, "fix", x[k]+0}' | sort
```

Reparto de todos los prefijos, para situar la muestra: docs 40, chore 20, feat 17, fix 8, sin prefijo 6, ci 4, test 3, refactor 3, merge 2, style 1.

```bash
git log --format='%s' HEAD | sed -E 's/^([a-zA-Z]+)(\([^)]*\))?!?:.*/\1/; t; s/.*/SIN_PREFIJO/' | sort | uniq -c
```

**Qué invalidaría esta cifra.**

- Mide la **etiqueta** que puso quien escribió el commit, no si hubo retrabajo. Un `fix` puede ser un ajuste de configuración (`fix(setup): no formatear database/schema.ts`, `fix(backend): fija jsonschema a 1.4.1`) y un `feat` puede reescribir algo que ya existía. El retrabajo que va en `refactor` (3), `chore` (20) o en un commit sin prefijo no entra en el cociente.
- Un `fix` no dice qué `feat` arregla ni cuándo se introdujo el defecto. El cociente por mes compara arreglos con funcionalidades del mismo mes natural, no la cadena causa-efecto.
- Los meses con menos de 5 commits en el denominador (julio, noviembre) cambian de cuartil con un solo commit más. Septiembre no tiene ningún commit de esos dos tipos: son 15 commits `docs`, `chore` y `merge`.
- Un squash al fusionar un PR funde varios `fix` en un solo `feat`, y un rebase cambia el mes al que se asigna.
- Hay cinco autores distintos con criterios de prefijo que no tienen por qué coincidir.

## 3. Las cinco métricas DORA

Lo que el repositorio contiene a `HEAD` y es relevante para esto:

- Ningún tag (`git tag | wc -l` da 0).
- Ningún commit con `revert`, `hotfix` o `rollback` en el asunto.
- 5 merges, 2 de ellos merges de pull request (`#1` y `#2`, ambos el 2026-10-28).
- Un workflow `.github/workflows/ci.yml` con los trabajos `test`, `image`, `lint-workflows`, `infra-plan` e `infra-apply`; `infra-apply` aplica el plan de Railway cuando se cierra un pull request fusionado.
- Una incidencia documentada, `docs/incidencias/INC-0412-tareas-que-no-salen.md` (abierta 2026-10-01, estado «sin reproducir»).
- Un objetivo de nivel de servicio en `docs/slo/api.md` con su indicador, objetivo, presupuesto de error y alerta.

```bash
git tag
git log --format='%h %ad %s' --date=short HEAD | grep -iE 'revert|hotfix|rollback'
git rev-list --count --merges HEAD
git ls-files | grep -iE '^\.github/|railway|incid|slo'
```

### 3.1 Frecuencia de despliegue

**No se puede calcular desde este repositorio.** No hay tags de versión, no hay commits ni ficheros que registren un despliegue con su fecha, y las ejecuciones de `infra-apply` viven en GitHub Actions y en Railway, no en git. El historial permite contar fusiones a `main` que disparan ese trabajo (2 merges de PR, los dos el 2026-10-28), pero una fusión no es un despliegue: el trabajo puede no ejecutarse, fallar o aplicar un plan vacío.

Lo que falta: un registro con fecha, hora, SHA desplegado y entorno por cada despliegue que termine. Quién tendría que guardarlo: quien mantenga el pipeline de CI, haciendo que `infra-apply` deje una marca en el repositorio (un tag `deploy/AAAA-MM-DD-sha` o una línea en un fichero de despliegues) o exportando el historial de ejecuciones de GitHub Actions.

### 3.2 Tiempo de entrega de un cambio

**No se puede calcular** como lo define DORA (desde el commit hasta que corre en producción), por la misma razón: no hay fecha de llegada a producción. Sí se puede calcular una parte, el tiempo desde el primer commit de un PR hasta su fusión, pero la muestra son 2 pull requests, los dos del mismo día y del mismo autor:

| PR | Primer commit de la rama (autor) | Fusión (committer) | Diferencia |
|---|---|---|---|
| #1 `feat/imagen-api` | 2026-10-28 18:36:25 -0500 | 2026-10-28 19:26:57 -0500 | 50 min |
| #2 `fix/railway-repositorio` | 2026-10-28 19:27:45 -0500 | 2026-10-28 19:34:31 -0500 | 7 min |

```bash
for m in a72f160 53546d6; do git log -1 --format='%ci %s' $m; git log --format='  %h %ai %s' $m^1..$m^2 | tail -1; done
```

Lo que invalida ese parcial: la fecha de autor del primer commit se reescribe con un rebase (ya pasó el 2026-08-28), los otros 102 commits no entraron por PR y no tienen fecha de fusión, y dos datos del mismo día no describen nada más que ese día.

Lo que falta: la fecha de despliegue de cada cambio (ver 3.1) y, si se quiere medir desde que se empieza el trabajo, la fecha de apertura del ticket o del PR, que está en GitHub y en Jira pero no en git. Quién tendría que guardarlo: el mismo registro de despliegues de 3.1 bastaría para unir SHA con fecha de producción; la fecha de apertura del PR la tiene GitHub y se puede exportar con `gh pr list --json`.

### 3.3 Tasa de cambios fallidos

**No se puede calcular.** Para contarla hace falta saber qué despliegues produjeron una degradación o exigieron una corrección, un rollback o un parche. El historial no tiene reverts ni hotfixes etiquetados, y los 8 `fix` del apartado 2 no dicen qué despliegue rompieron ni si llegaron a producción. La única incidencia registrada, INC-0412, no está ligada a ningún commit ni despliegue y figura como «sin reproducir».

Lo que falta: por cada despliegue, si provocó una incidencia, un rollback o un parche urgente. Quién tendría que guardarlo: quien atienda las incidencias, apuntando en cada una el SHA o el despliegue que la causó (en `docs/incidencias/` ya hay sitio), y quien despliegue, marcando los despliegues que son correcciones de otro anterior.

### 3.4 Tiempo de restauración

**No se puede calcular.** Hace falta la hora en que empezó una degradación en producción y la hora en que se restauró. La incidencia INC-0412 tiene fecha de apertura (2026-10-01) pero no hora de inicio del fallo ni de resolución, y su estado es «sin reproducir». No hay más incidencias en el repositorio.

Lo que falta: por cada incidencia, hora de inicio del impacto, hora de restauración y qué la restauró. Quién tendría que guardarlo: quien gestione las incidencias, en el propio fichero de `docs/incidencias/`, o el sistema de alertas definido en `docs/slo/api.md` si guarda cuándo se disparó y cuándo se recuperó cada alerta.

### 3.5 Fiabilidad

**No se puede calcular desde git.** Fiabilidad en DORA es cumplir el objetivo de nivel de servicio. El repositorio tiene el objetivo escrito (`docs/slo/api.md`, commit `259d7e4` del 2026-11-25, que además instrumenta el backend con OpenTelemetry), pero el indicador se mide con las peticiones reales en producción, y esas series de tiempo no están en git ni pueden estarlo.

Lo que falta: la serie del indicador en producción (peticiones buenas y totales por periodo) y el consumo del presupuesto de error. Quién tendría que guardarlo: quien opere el backend de telemetría al que exporta OpenTelemetry, que ya es adonde van a parar los datos desde el commit `259d7e4`; para traerlo a este repositorio bastaría un informe periódico con el porcentaje del SLI y el presupuesto gastado.

**Qué invalidaría lo anterior para las cinco métricas.** Que exista un registro de despliegues o de incidencias fuera de este repositorio (Railway, GitHub Actions, Jira, el backend de telemetría): este documento solo afirma que ese dato **no está en el historial de git local**, no que no exista.
