# Línea de partida

- **Fecha de la medición:** 2026-12-02
- **Versión medida:** `HEAD` = `9d5e57c`, 104 commits, del 2026-07-13 al 2026-11-25
- **Fuente:** solo el historial de git local alcanzable desde `HEAD` (sin `--all`)
- **Carpetas del apartado 1:** `backend/app`, `backend/database`, `backend/start` y `frontend/src`
- **Cómo repetirla:** los comandos se lanzan en `bash`, desde la raíz, con un clon completo. Para reproducir estas cifras, `HEAD` tiene que ser `9d5e57c`.

Este documento registra cifras. No valora si el proyecto va bien o mal. Donde falta el dato dice «no calculable».

---

## 1. Supervivencia del código

**Qué se cuenta.** «Añadidas» son las líneas que suman los commits con fecha igual o anterior al corte, sin merges y sin binarios. «Siguen hoy» son las líneas de `HEAD` que `git blame` atribuye a esos commits.

### Por fecha de autor

| Corte | Añadidas | Siguen hoy | Proporción | Muestra | Comandos |
|---|---:|---:|---:|---|---|
| 2026-07-31 | 2.096 | 1.671 | **79,7 %** | 3 commits | 1A y 1B |
| 2026-08-31 | 4.139 | 3.676 | **88,8 %** | 13 commits | 1A y 1B |

`HEAD` tiene 6.590 líneas en esas carpetas. El segundo corte incluye al primero: no son dos muestras independientes.

**1A. Líneas añadidas y commits**

```bash
git log HEAD --no-merges --date=short --format='C %ad' --numstat -- backend/app backend/database backend/start frontend/src | awk '/^C /{f=$2; if(f<="2026-07-31")m++; if(f<="2026-08-31")n++; next} NF>=3&&$1!="-"{if(f<="2026-07-31")a+=$1; if(f<="2026-08-31")b+=$1} END{print "2026-07-31: " a " lineas, " m " commits"; print "2026-08-31: " b " lineas, " n " commits"}'
```

**1B. Líneas que siguen hoy**

```bash
{ git log HEAD --date=short --format='D %H %ad'; git ls-tree -r -z --name-only HEAD -- backend/app backend/database backend/start frontend/src | xargs -0 -n1 git blame -l -s --root HEAD --; } | awk '$1=="D"{d[$2]=$3;next} {t++; if(!($1 in d)){x++;next} if(d[$1]<="2026-07-31")a++; if(d[$1]<="2026-08-31")b++} END{print "2026-07-31: " a; print "2026-08-31: " b; print "total HEAD: " t ", sin fecha: " x+0}'
```

### Por fecha de commit

| Corte | Añadidas | Siguen hoy | Proporción | Muestra | ¿Cambia? | Comandos |
|---|---:|---:|---:|---|---|---|
| 2026-07-31 | 876 | 464 | **53,0 %** | 1 commit | **Sí**: de 79,7 % a 53,0 % | 1C y 1D |
| 2026-08-31 | 4.139 | 3.676 | **88,8 %** | 13 commits | No | 1C y 1D |

**Por qué cambia julio y no agosto.** 19 commits de `HEAD` tienen una fecha de autor distinta de la de commit. Todos se escribieron entre el 2026-07-25 y el 2026-08-19, y todos llevan fecha de commit 2026-08-28. Dos de ellos (`6b255ec` y `ffcb0ec`) tocan estas carpetas y se escribieron en julio. Con la fecha de commit salen del corte de julio, pero siguen dentro del de agosto.

**1C. Líneas añadidas y commits**

```bash
git log HEAD --no-merges --date=short --format='C %cd' --numstat -- backend/app backend/database backend/start frontend/src | awk '/^C /{f=$2; if(f<="2026-07-31")m++; if(f<="2026-08-31")n++; next} NF>=3&&$1!="-"{if(f<="2026-07-31")a+=$1; if(f<="2026-08-31")b+=$1} END{print "2026-07-31: " a " lineas, " m " commits"; print "2026-08-31: " b " lineas, " n " commits"}'
```

**1D. Líneas que siguen hoy**

```bash
{ git log HEAD --date=short --format='D %H %cd'; git ls-tree -r -z --name-only HEAD -- backend/app backend/database backend/start frontend/src | xargs -0 -n1 git blame -l -s --root HEAD --; } | awk '$1=="D"{d[$2]=$3;next} {t++; if(!($1 in d)){x++;next} if(d[$1]<="2026-07-31")a++; if(d[$1]<="2026-08-31")b++} END{print "2026-07-31: " a; print "2026-08-31: " b; print "total HEAD: " t ", sin fecha: " x+0}'
```

**Commits con las dos fechas distintas**

```bash
git log HEAD --format='%as %cs' | awk '$1!=$2' | sort | uniq -c
```

### Segunda vía

| Cifra | Primera vía | Segunda vía | Diferencia |
|---|---:|---:|---:|
| Añadidas, autor, 07-31 | 2.096 | 2.096 (1E) | 0 |
| Añadidas, autor, 08-31 | 4.139 | 4.139 (1E) | 0 |
| Añadidas, commit, 07-31 | 876 | 876 (1E) | 0 |
| Añadidas, commit, 08-31 | 4.139 | 4.139 (1E) | 0 |
| Siguen hoy, autor, 07-31 | 1.671 | 1.672 (1F) | 1 |
| Siguen hoy, commit, 07-31 | 464 | 465 (1F) | 1 |
| Siguen hoy, ambas fechas, 08-31 | 3.676 | 3.676 (1F) | 0 |

La vía 1F no usa `git blame`. Toma las líneas que había en la foto del corte y resta las que borra un solo `git diff` hasta `HEAD`. Las fotos son `574c89e` (último commit escrito en julio), `ef597de` (último con fecha de commit de julio) y `2c0846c` (último de agosto). `574c89e` contiene además un commit escrito en agosto (`e908449`), que no toca las carpetas medidas. La diferencia de 1 línea no se ha rastreado hasta la línea concreta. Las cifras de peso (1G, 1H y 1I), la sensibilidad con `-w -M -C` y el recuento por día (2C) tienen una sola vía.

**1E. Añadidas, contadas con `--shortstat`** (la primera pareja es por autor, la segunda por commit)

```bash
git log HEAD --no-merges --date=short --format='C %ad %cd' --shortstat -- backend/app backend/database backend/start frontend/src | awk '/^C /{f=$2;g=$3;next} /changed/{v=0; for(i=2;i<=NF;i++) if($i ~ /^insertion/) v=$(i-1); if(f<="2026-07-31")a+=v; if(f<="2026-08-31")b+=v; if(g<="2026-07-31")c+=v; if(g<="2026-08-31")e+=v} END{print "autor: " a " " b; print "commit: " c " " e}'
```

**1F. Siguen hoy, sin `git blame`**

```bash
for s in 574c89e ef597de 2c0846c; do { git grep -I -c '' $s -- backend/app backend/database backend/start frontend/src | awk -F: '{print "T", $NF}'; git diff --numstat $s HEAD -- backend/app backend/database backend/start frontend/src | awk '$1!="-"{print "B", $2}'; } | awk -v s=$s '$1=="T"{t+=$2} $1=="B"{b+=$2} END{print s ": " t " lineas - " b " borradas = " t-b}'; done
```

### Qué pesa demasiado

| Commit | Qué es | Añadidas | Siguen hoy | Peso en 07-31 | Peso en 08-31 |
|---|---|---:|---:|---:|---:|
| `c1975a1` | Base inicial (plantillas de arranque) | 876 | 464 | 41,8 % | 21,2 % |
| `6b255ec` | Registro, login y perfil | 1.179 | 1.166 | 56,3 % | 28,5 % |
| `04940fc` | Capability de tareas | 1.449 | 1.425 | fuera del corte | 35,0 % |

- **Dos commits son el 98,0 % del corte de julio** (2.055 de 2.096). **Tres son el 84,7 % del de agosto** (3.504 de 4.139).
- **La base inicial explica casi toda la pérdida:** 412 de las 425 líneas que faltan en el corte de julio y 412 de las 463 que faltan en el de agosto. Dos archivos de esa plantilla, `frontend/src/App.css` (184) y `frontend/src/App.tsx` (122), suman 306 de esas 412.
- **Sin `c1975a1`,** por fecha de autor, la proporción sería 98,9 % (1.207 de 1.220) en julio y 98,4 % (3.212 de 3.263) en agosto. Sin ese commit, el corte de julio por fecha de commit se queda sin muestra: no calculable.
- **Ningún archivo domina las líneas añadidas.** El mayor es `frontend/src/App.css` en julio (8,8 %) y `frontend/src/pages/tasks-page.tsx` en agosto (9,4 %).

**1G. Añadidas y vivas por commit**

```bash
for h in c1975a1 6b255ec 04940fc; do { git show --numstat --format= $h -- backend/app backend/database backend/start frontend/src | awk '$1!="-"&&NF>=3{print "A", $1}'; git ls-tree -r -z --name-only HEAD -- backend/app backend/database backend/start frontend/src | xargs -0 -n1 git blame -l -s --root HEAD -- | grep "^$h" | awk '{print "V", 1}'; } | awk -v h=$h '$1=="A"{a+=$2} $1=="V"{v++} END{print h ": anadidas " a ", vivas " v}'; done
```

**1H. Líneas de la base inicial que ya no están, por archivo**

```bash
git diff --numstat c1975a1 HEAD -- backend/app backend/database backend/start frontend/src | sort -k2,2nr | head -3
```

**1I. Archivo con más líneas añadidas en cada corte**

```bash
for c in 2026-07-31 2026-08-31; do git log HEAD --no-merges --date=short --format='C %ad' --numstat -- backend/app backend/database backend/start frontend/src | awk -v c=$c '/^C /{ok=($2<=c);next} ok&&NF>=3&&$1!="-"{a[$3]+=$1;t+=$1} END{for(f in a) printf "%s %d %.1f%% %s\n", c, a[f], 100*a[f]/t, f}' | sort -k2,2nr | head -1; done
```

**1J. Sensibilidad a espacios y a código movido o copiado (`-w -M -C`), por fecha de autor**

```bash
{ git log HEAD --date=short --format='D %H %ad'; git ls-tree -r -z --name-only HEAD -- backend/app backend/database backend/start frontend/src | xargs -0 -n1 git blame -w -M -C -l -s --root HEAD --; } | awk '$1=="D"{d[$2]=$3;next} {t++; if(!($1 in d)){x++;next} if(d[$1]<="2026-07-31")a++; if(d[$1]<="2026-08-31")b++} END{print "2026-07-31: " a; print "2026-08-31: " b; print "total HEAD: " t ", sin fecha: " x+0}'
```

### Qué la invalidaría como medida

- **La muestra es de muy pocos commits.** El corte de julio por fecha de commit se apoya en uno solo.
- **Una reescritura del historial** (rebase, squash o importación) cambia las fechas. Aquí ya hay 19 commits con fechas distintas.
- **Mover o reformatear código** cambia a quién atribuye `git blame` cada línea. Con `-w -M -C` las líneas vivas por fecha de autor pasan a 1.701 (81,2 %) y 3.745 (90,5 %). Muestra: las mismas 6.590 líneas de `HEAD` que en 1B. Comando: 1J.
- **El tiempo de exposición es desigual.** Una línea de agosto ha tenido menos tiempo para cambiar que una de julio, así que los dos cortes no se comparan como una tendencia.
- **Cuenta todas las líneas igual:** código, comentarios, líneas en blanco y archivos generados (por ejemplo, `backend/database/schema.ts`).
- **Una línea que sobrevive no es una línea útil.** Puede seguir ahí porque nadie la usa.

---

## 2. Retrabajo aproximado

**Qué se cuenta.** Commits cuyo asunto empieza por `fix` dividido entre los que empiezan por `feat` o `fix`, por mes de la fecha de autor. Se acepta el ámbito entre paréntesis y `!`.

| Mes | `feat` | `fix` | Muestra (`feat` + `fix`) | Retrabajo |
|---|---:|---:|---:|---:|
| 2026-07 | 1 | 3 | 4 | **75,0 %** |
| 2026-08 | 3 | 2 | 5 | **40,0 %** |
| 2026-09 | 0 | 0 | 0 | **no calculable** (0 entre 0) |
| 2026-10 | 12 | 3 | 15 | **20,0 %** |
| 2026-11 | 1 | 0 | 1 | **0,0 %** |
| **Total** | **17** | **8** | **25** | **32,0 %** |

La muestra total es de 25 commits de los 104 de `HEAD`: los otros 79 llevan otro prefijo o ninguno.

**2A. Comando**

```bash
git log HEAD --date=format:%Y-%m --format='%ad %s' | awk '{m=$1; s=$2; t[m]; if(s ~ /^feat(\([^)]*\))?!?:/)a[m]++; if(s ~ /^fix(\([^)]*\))?!?:/)b[m]++} END{for(m in t){n=a[m]+b[m]; r=(n? sprintf("%.1f%%",100*b[m]/n):"no calculable"); print m, "feat=" a[m]+0, "fix=" b[m]+0, "n=" n, r}}' | sort
```

### Mes con más y con menos retrabajo

| | Mes | Valor | Muestra | Comando | Qué lo invalidaría |
|---|---|---:|---:|---|---|
| **Más retrabajo** | **2026-07** | 75,0 % | 4 commits | 2A | Muestra de 4: un `fix` menos lo deja en 66,7 % |
| **Menos retrabajo** | **2026-11** | 0,0 % | 1 commit | 2A | Muestra de 1: un solo `fix` lo deja en 50,0 % |

- **Septiembre no entra en la comparación:** no tiene commits `feat` ni `fix`. No es un 0 %.
- **Entre los meses con al menos un `fix`,** el menor es 2026-10, con 20,0 % sobre 15 commits.
- **En número de `fix`,** julio y octubre empatan con 3.

### Segunda vía

El recuento con `--grep` da las mismas cifras en los cinco meses.

**2B. Comando**

```bash
for t in feat fix; do git log HEAD --extended-regexp --grep="^$t(\([^)]*\))?!?:" --date=format:%Y-%m --format="$t %ad" | sort | uniq -c; done
```

### Qué pesa demasiado

- **2026-10-02** concentra 9 de los 15 commits `feat` y `fix` de octubre.
- **2026-07-25** concentra 3 de los 4 de julio.

**2C. Commits `feat` y `fix` por día**

```bash
git log HEAD --extended-regexp --grep='^(feat|fix)(\([^)]*\))?!?:' --format='%as' | sort | uniq -c
```

### Qué la invalidaría como medida

- **La fecha elegida.** Por fecha de commit, julio pasa a 100,0 % (1 de 1) y agosto a 50,0 % (4 de 8). Octubre y noviembre no cambian. Se obtiene con 2A cambiando `%ad` por `%cd`.
- **El prefijo lo escribe quien hace el commit.** Una corrección con prefijo `refactor`, `chore` o `docs` no cuenta, y un `fix` puede corregir algo que nunca falló para nadie.
- **Agrupar commits** (squash) cambia el numerador y el denominador sin cambiar el trabajo.
- **No relaciona cada `fix` con el `feat` que corrige,** así que no mide cuánto trabajo se rehízo.
- **Cinco commits o menos por mes** hacen que uno solo mueva la proporción muchos puntos: así están julio, agosto y noviembre.

---

## 3. Las cinco métricas DORA

**Resultado: las cinco son «no calculable» con este repositorio.** Los nombres y definiciones son los del programa DORA y no salen del historial. Los responsables se indican por función, porque el repositorio no dice quién la ocupa.

| Métrica | ¿Se puede calcular? | Qué dato falta | Quién tendría que empezar a guardarlo |
|---|---|---|---|
| **Tiempo de entrega de los cambios** (del commit a producción) | No calculable | Fecha y hora en que cada commit llegó a producción. La fecha del commit sí está; la del despliegue, no. | Quien mantiene el pipeline y la plataforma de despliegue |
| **Frecuencia de despliegue** | No calculable | Un registro de cada despliegue a producción: fecha, commit y resultado. | Quien mantiene el pipeline y la plataforma de despliegue |
| **Tiempo de recuperación de un despliegue fallido** | No calculable | Inicio del fallo, momento de la recuperación y despliegue que lo causó. | Quien atiende las incidencias, junto con quien mantiene el despliegue |
| **Tasa de fallos en los cambios** | No calculable | Total de despliegues y cuáles exigieron una intervención inmediata, como revertir o un arreglo urgente. | Quien mantiene el despliegue, que aporta el total, y quien atiende las incidencias, que marca los fallidos |
| **Tasa de retrabajo de despliegue** | No calculable | Qué despliegues no estaban planificados y se hicieron por una incidencia en producción. | Quien autoriza cada despliegue, que anota el motivo al lanzarlo |

El apartado 2 **no** sustituye a la tasa de retrabajo de despliegue: cuenta prefijos de commits, no despliegues.

### Qué se buscó en el historial

| Señal | Valor | Muestra | Comando | Qué la invalidaría |
|---|---:|---|---|---|
| Etiquetas alcanzables desde `HEAD` | 0 | 104 commits | 3A | Que existan etiquetas en el remoto y no en este clon |
| Notas de git | 0 | El clon local | 3B | Que las notas no se hayan descargado |
| Commits de reversión con el mensaje estándar | 0 | 104 commits | 3C | Que se revirtiera a mano, con otro mensaje |
| Merges de pull request | 2 | 5 merges | 3D | Que se fusionara con squash o rebase: no deja merge |
| Archivos de incidencia | 1 | `docs/incidencias` en `HEAD` | 3E | Que las incidencias se registren fuera del repositorio |

- **Un merge no es un despliegue.** `.github/workflows/ci.yml` dice que la plataforma despliega tras el push a `main`, pero el resultado no queda en git.
- **La única incidencia, `INC-0412`,** tiene fecha de apertura (2026-10-01) y consta como «sin reproducir». No registra cierre ni un despliegue que la causara.

```bash
# 3A
git tag --merged HEAD | wc -l
# 3B
git notes list | wc -l
# 3C
git log HEAD --oneline --grep='^This reverts commit' | wc -l
# 3D
git log HEAD --merges --oneline --grep='^Merge pull request' | wc -l
git rev-list --count --merges HEAD
# 3E
git ls-tree -r --name-only HEAD docs/incidencias | wc -l
```

**Segunda vía** (etiquetas del clon entero, referencias de notas, asuntos que empiezan por «Revert», pull requests por asunto y archivos con nombre `INC-`)

```bash
git for-each-ref refs/tags | wc -l
git for-each-ref refs/notes | wc -l
git log HEAD --format=%s | grep -ciE '^revert'
git log HEAD --format=%s | grep -c '^Merge pull request'
git ls-tree -r --name-only HEAD | grep -c '/INC-'
```

---

## Anexo: prueba corta

Commits y líneas añadidas por mes, medidos antes de escribir esta página. **Cubre todo el repositorio, no las cuatro carpetas del apartado 1**, así que sus líneas no se comparan con las de ese apartado. Los meses son los de la fecha de autor, sobre `HEAD` = `9d5e57c`.

| Mes | Commits | Líneas añadidas |
|---|---:|---:|
| 2026-06 | 0 | 0 |
| 2026-07 | 17 | 16.142 (*) |
| 2026-08 | 32 | 12.251 |
| 2026-09 | 15 | 4.710 |
| 2026-10 | 37 (*) | 14.539 |
| 2026-11 | 3 | 2.488 |
| **Total** | **104** | **50.130** |
| **Promedio mensual (entre 6)** | **17,3** | **8.355** |

(*) Valor máximo. El primer commit es del 2026-07-13: junio es cero porque el historial no existía. Diciembre no tiene commits.

| Cifra | Valor | Muestra | Comando | Qué la invalidaría |
|---|---:|---|---|---|
| Commits por mes | Los de la tabla | 104 commits, 5 de ellos merges | A1 | Agrupar commits (squash) o usar la fecha de commit: julio pasa de 17 a 10 y agosto de 32 a 39 (A5) |
| Líneas añadidas por mes | Las de la tabla | 99 commits (sin merges), sin binarios | A2 | Archivos generados, mover archivos o un solo commit grande: la base inicial aporta 11.500 líneas a julio |
| Líneas que son de `package-lock.json` | **39,6 %** (19.868 de 50.130) | 3 archivos: `backend/` (9.959), `frontend/` (9.863) y `.railway/` (46) | A3 | Regenerar un lockfile cambia la cifra sin que nadie escriba código |

**A1. Commits por mes**

```bash
git log HEAD --format='%ad' --date=format:%Y-%m | sort | uniq -c
```

**A2. Líneas añadidas por mes**

```bash
git log HEAD --no-merges --numstat --format='C %ad' --date=format:%Y-%m | awk '/^C /{m=$2;next} NF>=3&&$1!="-"{a[m]+=$1;t+=$1} END{for(m in a)print m,a[m]; print "total",t}' | sort
```

**A3. Líneas añadidas en `package-lock.json`**

```bash
git log HEAD --no-merges --numstat --format='' -- '*package-lock.json' | awk -F'\t' 'NF==3&&$1!="-"{a[$3]+=$1;t+=$1} END{for(f in a)print a[f],f; print t,"total"}' | sort -rn
```

**A4. Segunda vía de las líneas, con `--shortstat`** (da el mismo total)

```bash
git log HEAD --no-merges --shortstat --format='C %ad' --date=format:%Y-%m | awk '/^C /{m=$2;next} /changed/{for(i=2;i<=NF;i++) if($i ~ /^insertion/){a[m]+=$(i-1);t+=$(i-1)}} END{for(m in a)print m,a[m]; print "total",t}' | sort
```

**A5. Commits por mes según la fecha de commit**

```bash
git log HEAD --format='%cd' --date=format:%Y-%m | sort | uniq -c
```

**Líneas que aporta la base inicial**

```bash
git show --numstat --format= c1975a1 | awk '$1!="-"{s+=$1} END{print s}'
```
