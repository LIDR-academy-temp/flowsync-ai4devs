# Línea de partida

Medida el **2026-12-03** sobre la rama `adopcion-eq`, cuyo `HEAD` es `9d5e57c` (el mismo commit que `upstream/s18/start`). Solo se ha usado el **historial de git local**: ningún dato sale de GitHub, de Railway ni de ninguna otra herramienta. El historial está completo (`git rev-parse --is-shallow-repository` devuelve `false`).

Este documento da cifras, no conclusiones: no dice si el proyecto va bien o mal. Lo que no se puede calcular se deja dicho, sin estimar.

## Convenciones comunes

- **Fecha de autor** (`%ad`): cuándo se escribió el cambio, en la zona horaria del propio autor, tal como la guarda el commit. Se agrupa con `--date=format:%Y-%m-%d`. La **fecha de commit** (`%cd`) es cuándo se registró en esta rama; difiere de la de autor tras un `rebase`, un `cherry-pick` o un `amend`.
- **Commits** = los alcanzables desde `HEAD`, **sin merges** (`--no-merges`): 99 de los 104. Los 5 merges no aportan diff propio.
- **Las cuatro rutas** = `backend/app`, `backend/database`, `backend/start` y `frontend/src`.
- Un corte de fecha es **inclusivo**: «2026-07-31» incluye todo el día 31 (comparación de cadenas `AAAA-MM-DD`).

---

## 1. Supervivencia del código

Para cada corte: líneas añadidas en las cuatro rutas por los commits con fecha igual o anterior al corte, y cuántas de ellas siguen hoy en `HEAD` según `git blame`.

### Con la fecha de autor (la medida pedida)

| Corte | Commits con cambios en las rutas | Líneas añadidas | Siguen hoy | Proporción |
|---|---:|---:|---:|---:|
| 2026-07-31 | 3 | 2.096 | 1.671 | **79,7 %** |
| 2026-08-31 | 13 | 4.139 | 3.676 | **88,8 %** |

### Con la fecha de commit (la comprobación)

| Corte | Commits con cambios en las rutas | Líneas añadidas | Siguen hoy | Proporción |
|---|---:|---:|---:|---:|
| 2026-07-31 | 1 | 876 | 464 | **53,0 %** |
| 2026-08-31 | 13 | 4.139 | 3.676 | **88,8 %** |

**Con la fecha de commit sí sale otra cosa en el corte de julio** (53,0 % frente a 79,7 %); en el de agosto no cambia nada. La causa está en el historial: dos commits de frontend (`6b255ec` y `ffcb0ec`) tienen fecha de autor 2026-07-25 y fecha de commit 2026-08-28, igual que otros seis commits de agosto que tocan esas rutas (en todo el repositorio son 19 los commits con fecha de commit 2026-08-28 y fecha de autor anterior). Es decir, fueron reescritos o reaplicados el 28 de agosto, y su contenido cuenta para el corte de julio solo si se mira la fecha de autor.

**Tamaño de la muestra.** En `HEAD` hay 6.590 líneas en las cuatro rutas (91 ficheros rastreados, ninguno binario), atribuidas por `git blame` a 25 commits distintos y a ningún merge. En toda la historia, 28 commits tocaron esas rutas y añadieron 7.059 líneas. En las cuatro rutas, `numstat` marca como binarios (sin recuento de líneas) solo 2 entradas: `frontend/src/assets/hero.png`, en los commits `c1975a1` y `6b255ec`.

**Comandos** (`$TMP` es un directorio temporal; `F` es `ad` para la fecha de autor y `cd` para la de commit):

```bash
PATHS="backend/app backend/database backend/start frontend/src"

# 1) Para cada línea de HEAD en las rutas, el commit que la escribió según git blame
git ls-files $PATHS | while read -r f; do
  git blame --line-porcelain HEAD -- "$f" | grep -E '^[0-9a-f]{40} [0-9]+ [0-9]+' | cut -d' ' -f1
done > "$TMP/blame_shas.txt"

for F in ad cd; do for C in 2026-07-31 2026-08-31; do
  # 2) Líneas añadidas por los commits con fecha <= corte, solo en las rutas
  git log --no-merges --numstat --format="@@%H %$F" --date=format:%Y-%m-%d HEAD -- $PATHS \
    | awk -v c=$C '/^@@/{ok=($2<=c);next} ok&&NF>=3&&$1!="-"{s+=$1} END{print s+0}'

  # 3) Commits con fecha <= corte, y cuántas líneas de HEAD llevan su firma en el blame
  git log --no-merges --format="%H %$F" --date=format:%Y-%m-%d HEAD | awk -v c=$C '$2<=c{print $1}' > "$TMP/shas_${F}_${C}.txt"
  awk 'NR==FNR{s[$1]=1;next} ($1 in s){n++} END{print n+0}' "$TMP/shas_${F}_${C}.txt" "$TMP/blame_shas.txt"
done; done
```

**Qué la invalidaría como medida:**

- **La fecha elegida.** Lo acabamos de ver: el mismo corte da 79,7 % o 53,0 % según se use la fecha de autor o la de commit. Las fechas de un commit las escribe quien lo crea y pueden reescribirse.
- **`git blame` atribuye cada línea al último commit que la tocó.** Si una línea se reformatea, se mueve de fichero o se le cambia un espacio, deja de contar como superviviente aunque su contenido siga ahí (por defecto `git blame` no sigue líneas copiadas entre ficheros). Subestima la supervivencia; no sé cuánto.
- **Código generado.** `backend/database/schema.ts` es un fichero autogenerado desde las migraciones: 86 líneas en `HEAD`, de las que 50 estaban añadidas a 2026-07-31 y 82 a 2026-08-31. Que sobreviva o no no dice nada sobre quien lo escribió.
- **No distingue quién escribió la línea.** 47 de los 99 commits llevan un `Co-Authored-By: Claude …`, pero es un trailer por commit, no por línea, y nadie obliga a ponerlo. No se puede separar «líneas con agente» de «líneas sin agente».
- **Muestra pequeña en julio:** 3 commits (1 con la fecha de commit). Un solo commit mueve la proporción varios puntos.
- **Que una línea sobreviva no significa que sea buena**, ni que sea útil: es solo que nadie la ha vuelto a tocar.

---

## 2. Retrabajo aproximado

`fix` sobre la suma de `feat` y `fix`, por mes de la fecha de autor, según el prefijo convencional del asunto del commit (`fix:` o `fix(ámbito):`, y lo mismo para `feat`; con o sin `!`).

| Mes | `feat` | `fix` | `fix` / (`feat` + `fix`) | Commits del mes (sin merges) |
|---|---:|---:|---:|---:|
| 2026-07 | 1 | 3 | 75,0 % | 16 |
| 2026-08 | 3 | 2 | 40,0 % | 32 |
| 2026-09 | 0 | 0 | sin dato (0 / 0) | 13 |
| 2026-10 | 12 | 3 | 20,0 % | 35 |
| 2026-11 | 1 | 0 | 0,0 % | 3 |
| **Total** | **17** | **8** | **32,0 %** | **99** |

**Tamaño de la muestra.** Solo **25 de los 99 commits** (17 `feat` + 8 `fix`) entran en la cuenta. Los otros 74 son `docs` (40), `chore` (20), `ci` (4), `test` (3), `refactor` (3), `style` (1) y 3 sin prefijo convencional. Cada mes tiene entre 0 y 15 commits en el denominador.

**Comando:**

```bash
git log --no-merges --format='%ad|%s' --date=format:%Y-%m HEAD | awk -F'|' '{m=$1; s=$0; sub(/^[^|]*\|/,"",s); tot[m]++;
  if (s ~ /^fix(\([^)]*\))?!?:/) fix[m]++; else if (s ~ /^feat(\([^)]*\))?!?:/) feat[m]++}
  END{for (m in tot) printf "%s total=%d feat=%d fix=%d\n", m, tot[m], feat[m]+0, fix[m]+0}' | sort
```

**Qué la invalidaría como medida:**

- **El prefijo lo escribe quien commitea**: un `fix` mal etiquetado como `chore`, o al revés, cambia la cifra, y el historial no lo comprueba.
- **No mide retrabajo sobre lo entregado.** Un `fix` puede corregir una funcionalidad aún sin publicar, o ser un ajuste trivial; no se sabe qué código arreglan ni si ya estaba en producción.
- **Cuenta commits, no tamaño**: un `feat` puede ser un solo commit enorme (por ejemplo, `04940fc`, «la capability de tareas completa») y un `fix`, una línea.
- **Denominadores de 0 a 15 commits**: con 4 o 5 commits en el mes, un solo commit cambia el porcentaje en 20 o 25 puntos. Septiembre no tiene dato.
- **Los 74 commits sin `feat` ni `fix`** (el 75 %) quedan fuera, incluido cualquier arreglo que se haya escrito como `chore` o `docs`.
- **Mismo problema de fechas que en el apartado 1**: el mes sale de la fecha de autor y hay commits reescritos (los del 2026-07-25 con commit del 2026-08-28).

---

## 3. Las cinco métricas DORA

Son las cinco que define DORA: plazo de entrega de los cambios, frecuencia de despliegue, tiempo de recuperación de un despliegue fallido, tasa de fallo de los cambios y tasa de retrabajo de los despliegues. Todas hablan de **despliegues** y de **incidencias**, y ninguno de los dos vive en el historial de git.

**Lo que el repositorio sí tiene:** `.railway/railway.ts` declara la infraestructura y que la API se construye desde la rama `main` de un repositorio, con comprobación de salud en `/health` (según el commit `fa9e234`, de un repositorio distinto de este); `.github/workflows/ci.yml` tiene los trabajos `infra-plan` e `infra-apply`; hay 2 merges de pull request (#1 y #2, del 2026-10-28); no hay **ninguna etiqueta** (`git tag` devuelve 0); ningún mensaje de commit contiene `revert`, `hotfix` ni `rollback`; y hay **una** incidencia escrita, `INC-0412` (abierta el 2026-10-01, estado «sin reproducir», sin fecha de cierre).

| Métrica | ¿Se puede calcular con este repositorio? | Qué dato falta | Quién tendría que empezar a guardarlo |
|---|---|---|---|
| **Frecuencia de despliegue** | **No.** | La lista de despliegues a producción con su fecha y su resultado. Git guarda cambios, no cuándo se desplegaron. Declarar la infraestructura (`.railway/`) no deja registro de cada despliegue, y los 2 merges de PR no prueban que se desplegara nada. | Quien administra el proyecto en la plataforma de despliegue y en GitHub Actions, que son quienes tienen ese historial. |
| **Plazo de entrega de los cambios** | **No.** Solo está el principio (cuándo se escribió el cambio), no el final (cuándo llegó a producción). | La fecha y hora de despliegue de cada cambio. Además, la fecha de autor no es un buen principio: dos commits del 2026-07-25 se registraron el 2026-08-28, 34 días después. | Igual que la frecuencia de despliegue: quien guarda los despliegues, con el identificador del commit desplegado. |
| **Tasa de fallo de los cambios** | **No.** | Qué despliegues causaron un fallo que hubo que remediar. Los 8 commits `fix` no están ligados a ningún despliegue, y no hay ningún `revert`, `hotfix` ni `rollback` que sirva de marca. | Quien atiende las incidencias (soporte o guardia), anotando qué despliegue las causó. |
| **Tiempo de recuperación de un despliegue fallido** | **No.** | Cuándo empezó cada fallo y cuándo se restableció el servicio. La única incidencia (`INC-0412`) tiene fecha de apertura, no de cierre, y su estado es «sin reproducir»: no consta que fuera un despliegue fallido. | Quien atiende las incidencias, con hora de inicio y de resolución. |
| **Tasa de retrabajo de los despliegues** | **No.** | Cuántos despliegues no estaban planificados y se hicieron para reparar una incidencia, y el total de despliegues. Falta tanto el registro de despliegues como la marca de «no planificado». | Quien guarda los despliegues, con una etiqueta de motivo, y quien atiende las incidencias, para enlazarlos. |

**Qué NO se ha hecho:** no se ha usado ningún sustituto (commits, merges o ficheros de `.railway/`) para rellenar estas métricas. Hacerlo daría un número con aspecto de DORA que no lo es.

**Qué invalidaría esta tabla:** que existan etiquetas, un historial de despliegues o un registro de incidencias fuera de este repositorio, en la plataforma o en el sistema de soporte. Esta tabla solo afirma que no están **aquí**.
