# Línea de partida

Todas las cifras salen **solo del git local**, sobre `HEAD` de la rama `adopcion-vmrr` (`9d5e57c`, 2026-12-04). No se ha consultado GitHub, Railway ni ningún otro servicio. Las fechas se cortan en la zona horaria de cada commit (`--date=format:`) y el corte incluye el día indicado.

Abreviatura usada en los comandos:

```bash
P="backend/app backend/database backend/start frontend/src"
```

## 1. Supervivencia del código

Pregunta: de las líneas que añadieron los commits con fecha igual o anterior al corte en `$P`, ¿cuántas siguen hoy en `HEAD` según `git blame`?

### Con la fecha de autor (`%ad`)

| Corte | Commits (sin merges) | Líneas añadidas | Siguen en `HEAD` | Supervivencia |
|---|---|---|---|---|
| 2026-07-31 | 3 | 2096 | 1671 | 79,7 % |
| 2026-08-31 | 13 | 4139 | 3676 | 88,8 % |

Detalle de 2026-07-31: `c1975a1` 876 → 464, `6b255ec` 1179 → 1166 y `ffcb0ec` 41 → 41.

### Con la fecha de commit (`%cd`)

| Corte | Commits (sin merges) | Líneas añadidas | Siguen en `HEAD` | Supervivencia |
|---|---|---|---|---|
| 2026-07-31 | 1 | 876 | 464 | 53,0 % |
| 2026-08-31 | 13 | 4139 | 3676 | 88,8 % |

**Sí, sale diferente en el corte de julio.** En la historia de `HEAD`, 7 commits tienen la fecha de autor del 25 o el 26 de julio y la de commit del **2026-08-28**, porque se rebasaron ese día. Dos de ellos tocan `$P`, `6b255ec` (1179 líneas) y `ffcb0ec` (41), y con `%cd` se quedan fuera del corte. En el corte de agosto no cambia nada, porque todos los commits rebasados tienen fecha de commit anterior al 31.

### Comandos

Hay que cambiar `C` por el corte y `D` por `ad` o `cd`.

```bash
C=2026-07-31; D=ad
# commits
git log HEAD --no-merges --date=format:%Y-%m-%d --format=%$D -- $P | awk -v c=$C '$1<=c' | wc -l
# líneas añadidas (suma de inserciones de --numstat; los binarios, que salen como "-", no suman)
git log HEAD --no-merges --date=format:%Y-%m-%d --format="C %$D" --numstat -- $P \
  | awk -v c=$C '$1=="C"{ok=($2<=c);next} ok && $1~/^[0-9]+$/{s+=$1} END{print s}'
# líneas que siguen: blame de cada fichero de $P en HEAD (6590 líneas en 91 ficheros), contando las
# atribuidas a un commit con fecha <= corte
awk 'NR==FNR{s[$1];next} ($1 in s){n++} END{print n}' \
  <(git log HEAD --date=format:%Y-%m-%d --format="%H %$D" | awk -v c=$C '$2<=c{print $1}') \
  <(for f in $(git ls-tree -r --name-only HEAD -- $P); do git blame --root -l -s HEAD -- "$f"; done | tr -d '^' | cut -c1-40)
```

### Qué invalida la medida

- **El 42 % de lo añadido hasta julio no lo escribió el equipo.** `c1975a1` (876 líneas, 2026-07-13) es el starter de AdonisJS y React importado tal cual.
- **Hay código generado dentro de `$P`.** `backend/database/schema.ts` se regenera desde las migraciones y `frontend/src/components/ui/*` lo escribe el CLI de shadcn. Cuando se regeneran, las líneas «mueren» sin que nadie las haya cambiado, y al revés. Un ejemplo: `b162522` formateó `schema.ts`, añadió 12 líneas y no queda ninguna.
- **`git blame` se lanzó sin `-M`, `-C` ni `-w`.** Una línea que se mueve o se copia, o que solo se reformatea (Prettier, espacios), cuenta como muerta y se le atribuye al commit que la movió.
- **`--numstat` está limitado a `$P`.** Un fichero que entra en `$P` desde fuera cuenta entero como añadido.
- **Las dos fechas se pueden reescribir.** La de autor se conserva al rebasar, pero la pone el reloj de quien escribe. La de commit la reescribe el rebase, como se vio arriba.
- **Se mide `HEAD` de `adopcion-vmrr`,** no lo que hay en `main` ni en producción, y deja fuera los cambios sin commitear.

## 2. Retrabajo aproximado

Fórmula: `fix / (feat + fix)` por mes de la fecha de autor, clasificando cada commit por el prefijo convencional de su asunto (`fix:`, `fix(ámbito):`, `feat:`, `feat(ámbito):`, con `!` opcional). Los merges no cuentan.

| Mes | `fix` | `feat` | Muestra (`feat` + `fix`) | Commits del mes | Retrabajo |
|---|---|---|---|---|---|
| 2026-07 | 3 | 1 | 4 | 16 | 75 % |
| 2026-08 | 2 | 3 | 5 | 32 | 40 % |
| 2026-09 | 0 | 0 | 0 | 13 | sin definir (0/0) |
| 2026-10 | 3 | 12 | 15 | 35 | 20 % |
| 2026-11 | 0 | 1 | 1 | 3 | 0 % |

### Comando

```bash
git log HEAD --no-merges --date=format:%Y-%m --format='%ad %s' \
  | awk '{m=$1; s=substr($0,9)} s~/^fix(\([^)]*\))?!?:/{f[m]++} s~/^feat(\([^)]*\))?!?:/{t[m]++} {a[m]++}
         END{for(k in a) printf "%s fix=%d feat=%d total=%d\n",k,f[k],t[k],a[k]}' | sort
```

### Qué invalida la medida

- **La muestra es mínima.** Solo 25 de los 99 commits sin merge son `feat` o `fix`, y ningún mes llega a 16.
- **El prefijo lo elige quien escribe el mensaje y nadie lo comprueba.** Hay asuntos sin prefijo convencional: dos `s2/end:` y uno `final`.
- **Un `fix` no siempre corrige código del propio proyecto.** `5244a47` fija la versión de una dependencia, `775c1ff` es configuración de formateo y `b3cea08` arregla un script de carga de datos.
- **El mes del `fix` no tiene por qué ser el del `feat` que corrige.** El cociente mensual mezcla retrabajo de meses anteriores.
- **Un squash o un rebase cambian el número de commits** sin que cambie el trabajo hecho.
- **La historia incluye ramas de sesión fusionadas.** Entran `s8` y `s9`, y 4 autores distintos.

## 3. Las cinco métricas DORA

Ninguna de las cinco se puede calcular con este repositorio. El git local registra cuándo se escribe y se confirma un cambio. **No guarda ningún despliegue ni ningún fallo en producción.** El CI dice qué debería desencadenar un despliegue: el push a `main`, con Railway esperando a que pase el CI (`.github/workflows/ci.yml`, líneas 22-26). El registro de que el despliegue ocurrió vive en Railway y en GitHub Actions, no en git. Un push tampoco queda en la historia: `main` local está parada en `a699566` (2026-07-24). Hay una sola incidencia escrita, `docs/incidencias/INC-0412-tareas-que-no-salen.md`. Tiene solo la fecha de apertura (2026-10-01, sin hora), está «sin reproducir», no tiene cierre y no apunta a ningún despliegue.

| Métrica | ¿Se puede con este repo? | Dato concreto que falta | Quién tendría que empezar a guardarlo |
|---|---|---|---|
| Frecuencia de despliegue | No | Un registro por cada despliegue a producción, con fecha y hora y SHA desplegado (por ejemplo, una etiqueta git por despliegue o un fichero que escriba el pipeline). | Quien mantiene `ci.yml` y el servicio `api` en Railway (`.railway/`). |
| Tiempo de entrega de cambios (*change lead time*) | No. Git tiene la hora de cada commit, pero no cuándo llegó a producción. | Ese mismo registro de despliegues con su SHA, para enlazar cada commit con el primer despliegue que lo contiene. | Quien mantiene `ci.yml` y el servicio en Railway. |
| Tasa de fallo de cambios (*change fail rate*) | No | Por cada despliegue, si provocó un fallo en producción (rollback, hotfix o incidencia), enlazado a su SHA. | Quien abre las incidencias (INC-0412 la abrió soporte), anotando en cada una el despliegue que la causó. |
| Tiempo de recuperación de un despliegue fallido | No | Por cada fallo, la hora de inicio y la hora de recuperación. INC-0412 no tiene ninguna de las dos. | Quien abre y cierra las incidencias en `docs/incidencias/`. |
| Tasa de retrabajo de despliegues (*deployment rework rate*) | No. La sección 2 es retrabajo de commits, no de despliegues. | Por cada despliegue, si fue no planificado y lo provocó una incidencia en producción. | Quien despliega, marcándolo en el registro de despliegues y enlazándolo a la incidencia. |
