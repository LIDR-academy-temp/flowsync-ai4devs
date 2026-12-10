# Línea de partida

Medida solo con el historial de git local. No se ha usado la red, ni GitHub, ni Railway, ni ningún servidor MCP.

| Dato de la medición | Valor |
|---|---|
| Rama | `adopcion-ra` |
| HEAD («hoy») | `9d5e57c004cac20c7870125c1786e68f039c6a40` (fecha de autor y de commit: 2026-11-25) |
| Commits alcanzables desde HEAD | 104 (99 sin merges y 5 merges) |
| Día en que se midió | 2026-12-10 |
| Versión de git | 2.43.0 |

Los comandos se ejecutan en `bash`, desde la raíz del repositorio, con el árbol en el commit de HEAD indicado. Cada cifra lleva cuatro campos: valor, tamaño de la muestra, comando y qué la invalidaría.

## 0. Qué fecha usa cada comando

`git log --until` y `git log --before` filtran por la **fecha del commit**, no por la de autor. Se comprueba con el commit `6b255ec`, cuya fecha de autor es anterior al primer corte y cuya fecha de commit es posterior:

```bash
git log -1 --pretty='%h autor=%aI commit=%cI' 6b255ec
git log HEAD --until='2026-07-31 23:59:59 -0600' --pretty=%h | grep -c 6b255ec
git log HEAD --before='2026-07-31 23:59:59 -0600' --pretty=%h | grep -c 6b255ec
git log HEAD --pretty='%h %as' | awk '$2<="2026-07-31"' | grep -c 6b255ec
```

Salida:

```
6b255ec autor=2026-07-25T21:33:46-06:00 commit=2026-08-28T19:53:19-06:00
0
0
1
```

`--until` y `--before` lo dejan fuera (0); el filtro sobre `%as` (fecha de autor, `AAAA-MM-DD`) lo incluye (1). Por eso en esta página **ningún corte usa `--until` ni `--before`**: se imprime la fecha con `%as` (autor) o `%cs` (commit) y se compara como texto en `awk`.

## 1. Supervivencia del código

Definiciones:

- **Líneas añadidas:** suma de la columna de añadidas de `git log --numstat` de los commits cuya fecha sea la del corte o anterior, limitada a `backend/app`, `backend/database`, `backend/start` y `frontend/src`. Es una suma bruta: una línea reescrita tres veces cuenta tres veces.
- **Siguen hoy:** líneas de los archivos de esas cuatro carpetas en HEAD que `git blame` atribuye a uno de esos mismos commits.
- **Proporción:** siguen / añadidas.

### Comando

```bash
R="backend/app backend/database backend/start frontend/src"
{
  git log HEAD --pretty='C %H %as %cs'
  git log HEAD --full-history --no-merges --pretty='@%H' --numstat -- $R |
    awk '/^@/{h=substr($1,2); print "T",h; next} NF>=3 && $1!="-"{print "A",h,$1}'
  git ls-tree -r -z --name-only HEAD -- $R |
    xargs -0 -n1 git blame --line-porcelain HEAD -- |
    grep -E '^[0-9a-f]{40} [0-9]+ [0-9]+' | awk '{print "S",$1}'
} | awk '
  BEGIN { c[1]="2026-07-31"; c[2]="2026-08-31" }
  $1=="C" { f["autor",$2]=$3; f["commit",$2]=$4; next }
  $1=="S" { total++ }
  { for (i=1;i<=2;i++) for (j=1;j<=2;j++) { k=(j==1?"autor":"commit");
      if (f[k,$2] <= c[i]) { if($1=="T") n[i,k]++; if($1=="A") a[i,k]+=$3; if($1=="S") s[i,k]++ } } }
  END { print "corte fecha commits añadidas siguen proporción";
    for (i=1;i<=2;i++) for (j=1;j<=2;j++) { k=(j==1?"autor":"commit");
      printf "%s %s %d %d %d %.4f\n", c[i], k, n[i,k], a[i,k], s[i,k], s[i,k]/a[i,k] }
    print "líneas en HEAD en las cuatro carpetas:", total }'
```

Salida:

```
corte fecha commits añadidas siguen proporción
2026-07-31 autor 3 2096 1671 0.7972
2026-07-31 commit 1 876 464 0.5297
2026-08-31 autor 13 4139 3676 0.8881
2026-08-31 commit 13 4139 3676 0.8881
líneas en HEAD en las cuatro carpetas: 6590
```

La columna `commits` cuenta los commits del corte que tocan alguna de las cuatro carpetas.

### 1.1 Corte 2026-07-31, por fecha de autor

| Campo | |
|---|---|
| **Valor** | 2.096 líneas añadidas; 1.671 siguen en HEAD; proporción 1.671 / 2.096 = **79,72 %** |
| **Tamaño de la muestra** | 3 commits que tocan las cuatro carpetas (`c1975a1`, `6b255ec`, `ffcb0ec`), de los 17 con fecha de autor ≤ 2026-07-31 (16 sin merges). Las 1.671 líneas se buscan entre las 6.590 de los 91 archivos de esas carpetas en HEAD. |
| **Comando** | El del apartado «Comando», fila `2026-07-31 autor`. |
| **Qué la invalidaría** | Ver «Qué invalidaría estas cifras», más abajo. Específico de este corte: con 3 commits, uno solo (`c1975a1`, la base inicial, 876 líneas) pesa el 42 % del denominador. |

### 1.2 Corte 2026-08-31, por fecha de autor

| Campo | |
|---|---|
| **Valor** | 4.139 líneas añadidas; 3.676 siguen en HEAD; proporción 3.676 / 4.139 = **88,81 %** |
| **Tamaño de la muestra** | 13 commits que tocan las cuatro carpetas, de los 49 con fecha de autor ≤ 2026-08-31 (48 sin merges). Mismas 6.590 líneas de 91 archivos en HEAD. |
| **Comando** | El del apartado «Comando», fila `2026-08-31 autor`. |
| **Qué la invalidaría** | Ver «Qué invalidaría estas cifras». Específico de este corte: un solo commit (`04940fc`, 1.449 líneas, «la capability de tareas completa») pesa el 35 % del denominador, y su fecha de autor es una sola para todo ese trabajo. |

Desglose por commit (añadidas y siguen), para ver de dónde sale cada suma:

```bash
R="backend/app backend/database backend/start frontend/src"
{
  git log HEAD --full-history --no-merges --pretty='@%H %as %cs' --numstat -- $R |
    awk '/^@/{h=substr($1,2); print "D",h,$2,$3; next} NF>=3 && $1!="-"{print "A",h,$1}'
  git ls-tree -r -z --name-only HEAD -- $R |
    xargs -0 -n1 git blame --line-porcelain HEAD -- |
    grep -E '^[0-9a-f]{40} [0-9]+ [0-9]+' | awk '{print "S",$1}'
} | awk '$1=="D"{d[$2]=$3" "$4; o[++n]=$2} $1=="A"{a[$2]+=$3} $1=="S"{s[$2]++}
  END{print "commit autor fecha_commit añadidas siguen";
      for(i=n;i>=1;i--){h=o[i]; if(substr(d[h],1,10)<="2026-08-31") print substr(h,1,7), d[h], a[h]+0, s[h]+0}}'
```

```
commit autor fecha_commit añadidas siguen
c1975a1 2026-07-13 2026-07-13 876 464
6b255ec 2026-07-25 2026-08-28 1179 1166
ffcb0ec 2026-07-25 2026-08-28 41 41
b162522 2026-08-04 2026-08-28 12 0
775c1ff 2026-08-13 2026-08-28 1 1
04940fc 2026-08-13 2026-08-28 1449 1425
0aa5af7 2026-08-18 2026-08-28 2 0
99d1425 2026-08-18 2026-08-28 0 0
8c15707 2026-08-18 2026-08-28 1 1
4e03d1f 2026-08-20 2026-08-20 6 6
ea5db1f 2026-08-20 2026-08-20 12 12
cbe9617 2026-08-27 2026-08-27 381 381
16645cb 2026-08-27 2026-08-27 179 179
```

### 1.3 Comparación: fecha del commit en lugar de fecha de autor

| Corte | Por fecha de autor | Por fecha del commit | ¿Cambia? |
|---|---|---|---|
| 2026-07-31 | 3 commits; 2.096 añadidas; 1.671 siguen; 79,72 % | 1 commit; 876 añadidas; 464 siguen; **52,97 %** | Sí |
| 2026-08-31 | 13 commits; 4.139 añadidas; 3.676 siguen; 88,81 % | 13 commits; 4.139 añadidas; 3.676 siguen; 88,81 % | No |

| Campo | |
|---|---|
| **Valor** | En el corte 2026-07-31 la proporción pasa de 79,72 % a 52,97 %: salen del conjunto `6b255ec` y `ffcb0ec` (1.220 líneas añadidas, 1.207 que siguen), con fecha de autor 2026-07-25 y fecha de commit 2026-08-28. En el corte 2026-08-31 no cambia nada. |
| **Tamaño de la muestra** | 104 commits. **25** tienen fecha de autor y de commit distintas al segundo; **19** las tienen en días distintos; **7** en meses distintos. Esos 7 son los que cruzan el corte 2026-07-31; ninguno cruza el corte 2026-08-31. En los 19, la fecha de commit es 2026-08-28. |
| **Comando** | El del apartado «Comando», filas `commit`. El recuento de fechas distintas, debajo. |
| **Qué la invalidaría** | La fecha de commit la reescribe cualquier `rebase`, `cherry-pick` o `commit --amend`; la de autor se conserva por defecto pero también se puede fijar a mano. Ninguna de las dos está verificada por nadie: son lo que dice el historial. |

```bash
git log HEAD --pretty='%at %ct %as %cs' | awk '
  { n++; if ($1!=$2) inst++; if ($3!=$4) dia++; if (substr($3,1,7)!=substr($4,1,7)) mes++
    if ($3<="2026-07-31" && $4>"2026-07-31") c1++
    if (($3<="2026-08-31") != ($4<="2026-08-31")) c2++ }
  END { print "commits:", n; print "instante distinto:", inst; print "día distinto:", dia
        print "mes distinto:", mes; print "cruzan 2026-07-31:", c1+0; print "cruzan 2026-08-31:", c2+0 }'
```

```
commits: 104
instante distinto: 25
día distinto: 19
mes distinto: 7
cruzan 2026-07-31: 7
cruzan 2026-08-31: 0
```

### 1.4 Decisiones de método y cuánto cambia el número con la alternativa

| Decisión | Lo que se hizo | Alternativa | Cambio en las cifras por fecha de autor |
|---|---|---|---|
| Zona horaria del corte | El día del corte se lee en la zona horaria que guardó cada commit (`%as`); el corte incluye el día entero. | Leerlo en UTC: `TZ=UTC git log HEAD --pretty=%ad --date=format-local:%Y-%m-%d` | Ninguno: siguen siendo 17 y 49 commits. Alrededor del primer corte, las fechas de autor más cercanas son 2026-07-26 y 2026-08-04; alrededor del segundo, 2026-08-28 y ninguna hasta después del 2026-09-10. |
| Merges | Excluidos de las añadidas (`--no-merges`). `git log` no muestra el diff de un merge. | Incluirlos | Ninguno comprobable por `blame`: 0 de las 6.590 líneas de HEAD están atribuidas a un merge. El único merge anterior a los cortes (`9987cf0`) no tiene cambios propios en las cuatro carpetas (`git show --cc --numstat 9987cf0 -- $R` no lista ningún archivo). |
| Simplificación del historial | `--full-history`, para que el filtro por carpetas no descarte commits de una rama fusionada. | Sin `--full-history` | Ninguno: 2.096 y 4.139. |
| Renombrados | Detección por defecto de `git log` (un archivo renombrado sin cambios suma 0 añadidas) y `git blame` sin opciones (sigue el renombrado del archivo entero). | `--no-renames` en `git log` | Ninguno: 2.096 y 4.139. |
| Líneas movidas o copiadas entre archivos, y cambios de solo espacios | `git blame` sin opciones: una línea movida a otro archivo cuenta como nueva del commit que la movió. | `git blame -w -M -C` | Siguen 1.701 (81,15 %) y 3.745 (90,48 %): +30 y +69 líneas. Con solo `-w`, ninguno. |
| Archivos binarios | No suman líneas (`numstat` da `-`). Hay 2 apariciones, las dos de `frontend/src/assets/hero.png` (`c1975a1`, `6b255ec`); en HEAD no queda ningún binario en las cuatro carpetas. | No hay forma de contarlos en líneas | — |
| Líneas en blanco | Cuentan, en añadidas y en las que siguen. | Excluirlas en los dos lados (comando debajo) | 1.486 / 1.873 = 79,34 % y 3.303 / 3.728 = 88,60 %. |
| Código generado | Cuenta: el encargo fija las carpetas y `backend/database/schema.ts` está dentro. | Excluirlo | No calculado. |
| Alcance | Solo commits alcanzables desde HEAD. | Todas las ramas locales | No calculado: «siguen hoy» está definido sobre HEAD. |

Variante sin líneas en blanco:

```bash
R="backend/app backend/database backend/start frontend/src"
git log HEAD --full-history --no-merges --pretty='@%H %as' -p -- $R | awk '
  /^@[0-9a-f]{40} /{o1=($2<="2026-07-31"); o2=($2<="2026-08-31"); next}
  /^\+\+\+ /{next}
  /^\+/ && $0 !~ /^\+[ \t\r]*$/ { if(o1)n1++; if(o2)n2++ }
  END{print "añadidas no vacías:", n1, n2}'
{ git log HEAD --pretty='C %H %as'
  git ls-tree -r -z --name-only HEAD -- $R | xargs -0 -n1 git blame --line-porcelain HEAD --
} | awk '
  $1=="C"{a[$2]=$3; next}
  /^[0-9a-f]{40} [0-9]+ [0-9]+/{h=$1; next}
  /^\t/ && $0 !~ /^\t[ \t\r]*$/ { if(a[h]<="2026-07-31")n1++; if(a[h]<="2026-08-31")n2++ }
  END{print "siguen no vacías:", n1, n2}'
```

```
añadidas no vacías: 1873 3728
siguen no vacías: 1486 3303
```

### Qué invalidaría estas cifras

- **Un commit de formato o de reordenación.** `git blame` atribuye la línea al último commit que la tocó: pasar un formateador por un archivo baja la supervivencia sin que el código haya cambiado. `b162522` («formatea schema.ts generado») es un caso: sus 12 líneas ya no figuran.
- **Mover código entre archivos.** Sin `-M -C`, la línea movida cuenta como desaparecida (ver la tabla: +30 y +69 líneas).
- **Código generado dentro de las carpetas.** `backend/database/schema.ts` se regenera con cada migración; sus líneas no las escribió nadie y aparecen y desaparecen por una causa distinta.
- **Commits que agrupan trabajo.** La fecha de autor de `04940fc` (1.449 líneas) o de `c1975a1` (876) es una sola para todo su contenido; no dice cuándo se escribió cada línea.
- **Fechas reescritas.** 19 commits comparten fecha de commit 2026-08-28 con fechas de autor anteriores: el historial se reaplicó. La fecha de autor sobrevive a eso, pero es un dato editable.
- **Muestra pequeña.** 3 y 13 commits; un solo commit mueve la proporción varios puntos.
- **Tiempo de exposición distinto.** Las líneas del primer corte llevan un mes más expuestas a cambios que las que solo entran en el segundo; las dos proporciones no miden lo mismo.
- **Otro HEAD.** La cifra vale para `9d5e57c` en `adopcion-ra`. En otra rama o tras un `rebase`, cambia.
- **Lo que no mide.** Que una línea siga no dice si se usa, si es correcta ni quién o qué la escribió; el historial no distingue código escrito a mano de código generado por un agente.

## 2. Retrabajo aproximado

Commits `fix` sobre la suma de `feat` y `fix`, por mes de la fecha de autor (en la zona horaria de cada commit), según el prefijo del mensaje. Cuenta como `feat` o `fix` el asunto que empieza por `feat:`, `feat(ámbito):`, `fix:` o `fix(ámbito):` (con `!` opcional). Los merges no entran: ninguno lleva esos prefijos.

```bash
git log HEAD --no-merges --pretty='%ad %s' --date=format:%Y-%m | awk '
  { m=$1; n[m]++
    if      ($2 ~ /^feat(\([^)]*\))?!?:$/) f[m]++
    else if ($2 ~ /^fix(\([^)]*\))?!?:$/)  x[m]++
    else o[m]++ }
  END { for (m in n) { d=f[m]+x[m]
        printf "%s feat=%d fix=%d proporción=%s fuera=%d commits=%d\n",
          m, f[m], x[m], (d ? sprintf("%.4f", x[m]/d) : "no-se-puede-calcular"), o[m], n[m] } }' | sort
```

```
2026-07 feat=1 fix=3 proporción=0.7500 fuera=12 commits=16
2026-08 feat=3 fix=2 proporción=0.4000 fuera=27 commits=32
2026-09 feat=0 fix=0 proporción=no-se-puede-calcular fuera=13 commits=13
2026-10 feat=12 fix=3 proporción=0.2000 fuera=20 commits=35
2026-11 feat=1 fix=0 proporción=0.0000 fuera=2 commits=3
```

| Mes | `feat` | `fix` | Proporción `fix` / (`feat` + `fix`) | Muestra (`feat` + `fix`) | Fuera por no tener ninguno de los dos prefijos | Commits del mes (sin merges) | Merges del mes (aparte) |
|---|---:|---:|---|---:|---:|---:|---:|
| 2026-07 | 1 | 3 | 3 / 4 = 75,0 % | 4 | 12 | 16 | 1 |
| 2026-08 | 3 | 2 | 2 / 5 = 40,0 % | 5 | 27 | 32 | 0 |
| 2026-09 | 0 | 0 | no se puede calcular (0 / 0) | 0 | 13 | 13 | 2 |
| 2026-10 | 12 | 3 | 3 / 15 = 20,0 % | 15 | 20 | 35 | 2 |
| 2026-11 | 1 | 0 | 0 / 1 = 0,0 % | 1 | 2 | 3 | 0 |
| Total | 17 | 8 | — | 25 | 74 | 99 | 5 |

No hay commits con fecha de autor en diciembre de 2026.

| Campo | |
|---|---|
| **Valor** | La columna «Proporción» de la tabla, una por mes. |
| **Tamaño de la muestra** | La columna «Muestra»: 4, 5, 0, 15 y 1 commits. En total, 25 de 99 commits sin merges; 74 quedan fuera. |
| **Comando** | El de arriba. Merges por mes: `git log HEAD --merges --pretty=%ad --date=format:%Y-%m \| sort \| uniq -c` |
| **Qué la invalidaría** | (1) El prefijo lo escribe quien hace el commit: un arreglo metido en un `chore`, `refactor` o `docs`, o dentro de un `feat` grande, no cuenta. (2) Un `fix` no es necesariamente retrabajo de un `feat` de este proyecto: `fix(setup)` o `fix(backend): fija jsonschema` arreglan entorno y dependencias. (3) 74 de los 99 commits quedan fuera de la medida. (4) Las muestras van de 0 a 15 commits: en noviembre la proporción depende de un solo commit. (5) Agrupar commits (`squash`) o partirlos cambia los recuentos sin que cambie el trabajo. (6) Con la fecha del commit en lugar de la de autor, julio queda en 0 `feat` y 1 `fix` y agosto en 4 y 4; el resto no cambia (mismo comando con `%cd` en lugar de `%ad`). (7) Solo cuenta lo alcanzable desde HEAD. |

## 3. Las cinco métricas DORA

Se toma el conjunto actual de cinco métricas de DORA. Las ediciones anteriores del programa contaban como quinta la fiabilidad en lugar de la tasa de retrabajo de despliegues; va al final como nota.

Lo que hay en el repositorio que tiene que ver con despliegues:

```bash
git tag | wc -l
git log HEAD --pretty='%as %h %s' | grep -iE 'deploy|desplieg|railway|release|revert|rollback'
git ls-tree -r --name-only HEAD | grep -E '^(\.railway/|\.github/workflows/|docs/incidencias/|docs/slo/)'
```

- 0 etiquetas.
- 4 commits que mencionan Railway (`1dcf86a`, `fa9e234`, `53546d6`, `3e05b34`, todos del 2026-10-28): declaran la infraestructura y el pipeline, no registran ningún despliegue.
- `.github/workflows/ci.yml` y `.railway/` describen **cómo** se desplegaría (Railway despliega la API tras el push a `main`). Las ejecuciones y los despliegues, si los hubo, se guardan en GitHub Actions y en Railway, no en git.
- `docs/incidencias/` tiene un documento (`INC-0412`), con día de apertura, sin hora, sin cierre y sin despliegue asociado.

| # | Métrica | ¿Se puede calcular con este repositorio? | Qué dato falta | Quién tendría que empezar a guardarlo |
|---|---|---|---|---|
| 1 | **Frecuencia de despliegue** | **No se puede calcular.** | Un registro de cada despliegue a producción: fecha y hora, SHA desplegado y resultado. | Quien administre el pipeline de despliegue (GitHub Actions y Railway): el propio pipeline, dejando un registro por despliegue (por ejemplo, una etiqueta anotada o una línea en un archivo versionado). |
| 2 | **Tiempo de entrega de un cambio** (del commit a producción) | **No se puede calcular.** El inicio sí está (fecha de cada commit); el final no. | La hora en que cada SHA llegó a producción, es decir, el mismo registro de la métrica 1. | La misma persona o equipo que la 1. |
| 3 | **Tasa de fallo de los cambios** | **No se puede calcular.** | El registro de despliegues (denominador) y, para cada uno, si provocó un fallo que exigió intervención (numerador): incidencia enlazada al SHA o al despliegue. | Los despliegues, quien administre el pipeline. El enlace incidencia–despliegue, quien abra y atienda las incidencias (hoy `docs/incidencias/` no lo recoge). |
| 4 | **Tiempo de recuperación tras un despliegue fallido** | **No se puede calcular.** | Para cada despliegue fallido, la hora en que se detectó el fallo y la hora en que el servicio quedó restablecido. | Quien atienda las incidencias o la guardia de producción, en el registro de incidencias, con hora de inicio y de cierre. |
| 5 | **Tasa de retrabajo de despliegues** (despliegues no planificados para corregir un fallo en producción) | **No se puede calcular.** | El registro de despliegues con una marca de cuáles fueron no planificados y por qué incidencia. | Quien administre el pipeline, con la marca puesta por quien lanza el despliegue de corrección. |

Notas:

- **No se usa ningún sustituto.** Los commits o los merges en `main` no son despliegues, y el retrabajo del apartado 2 (prefijos `fix`) no es la métrica 5: cuenta commits, no despliegues.
- **Fiabilidad (quinta métrica en ediciones anteriores de DORA): no se puede calcular.** `docs/slo/api.md` escribe un objetivo; las mediciones contra ese objetivo viven en la telemetría, no en git. Tendría que guardarlas quien opere la observabilidad del servicio.
- **Tamaño de la muestra de este apartado:** 0 despliegues registrados en git, 1 documento de incidencia.
- **Qué invalidaría el «no se puede»:** que exista un registro de despliegues fuera del historial local (GitHub, Railway, otra rama u otro repositorio). Esta medición no lo ha consultado porque su fuente es solo el git local.
