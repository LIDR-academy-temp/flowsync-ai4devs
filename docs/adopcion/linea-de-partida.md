# Línea de partida

## 1. Supervivencia del código

Ámbito: `backend/app`, `backend/database`, `backend/start` y `frontend/src`, sobre `HEAD` de la rama `adopcion-vmrr` (`9d5e57c`). Solo el git local.

Criterios:

- **Fecha:** la de autor, en la zona horaria de cada commit. El corte incluye el día indicado.
- **Cohorte:** los commits sin merge con fecha de autor igual o anterior al corte.
- **Líneas añadidas:** la suma de inserciones de `--numstat`. Los binarios, que salen como `-`, no suman.
- **Líneas vigentes:** las que `git blame` sobre `HEAD` atribuye a un commit de la cohorte, entre las 6590 líneas de los 91 ficheros de esas rutas.

| Corte | Commits de la cohorte | a) Líneas añadidas | b) Líneas vigentes hoy | c) Proporción b/a |
|---|---|---|---|---|
| 2026-07-31 | 3 | 2096 | 1671 | 1671/2096 = 79,72 % |
| 2026-08-31 | 13 | 4139 | 3676 | 3676/4139 = 88,81 % |

### Comandos exactos

Para el corte 2026-07-31. Para el de 2026-08-31 son los mismos con `c=2026-08-31`.

```bash
# tamaño de la cohorte (commits)
git log HEAD --no-merges --date=format:%Y-%m-%d --format=%ad -- backend/app backend/database backend/start frontend/src \
  | awk -v c=2026-07-31 '$1<=c' | wc -l

# a) líneas añadidas
git log HEAD --no-merges --date=format:%Y-%m-%d --format='C %ad' --numstat -- backend/app backend/database backend/start frontend/src \
  | awk -v c=2026-07-31 '$1=="C"{ok=($2<=c);next} ok && $1~/^[0-9]+$/{s+=$1} END{print s}'

# b) líneas vigentes de la cohorte (la segunda cifra que imprime es el total de líneas en HEAD: 6590)
awk 'NR==FNR{s[$1];next} ($1 in s){n++} END{print n, FNR}' \
  <(git log HEAD --date=format:%Y-%m-%d --format='%H %ad' | awk -v c=2026-07-31 '$2<=c{print $1}') \
  <(for f in $(git ls-tree -r --name-only HEAD -- backend/app backend/database backend/start frontend/src); do git blame --root -l -s HEAD -- "$f"; done | tr -d '^' | cut -c1-40)
```

El corte se hace con `awk` sobre `%ad` y no con `--until`/`--before`, porque esas opciones filtran por la fecha de commit.

### Qué invalidaría estas cifras

- **Código que no escribió el equipo.** `c1975a1` (2026-07-13) es el starter de AdonisJS y React importado. Aporta 876 de las 2096 líneas del corte de julio y 464 de sus 1671 vigentes.
- **Código generado dentro de las rutas.** `backend/database/schema.ts` se regenera desde las migraciones y `frontend/src/components/ui/*` lo escribe el CLI de shadcn. Una regeneración «mata» y «crea» líneas sin trabajo humano. Por ejemplo, `b162522` añadió 12 líneas a `schema.ts` y no queda ninguna.
- **`git blame` se lanzó sin `-M`, `-C` ni `-w`.** Una línea movida, copiada o solo reformateada cuenta como muerta.
- **`--numstat` está limitado a las cuatro rutas.** Un fichero que entra en ellas desde fuera cuenta entero como añadido.
- **La fecha de autor la pone el reloj de quien escribe** y se puede reescribir.
- **Se mide `HEAD` de `adopcion-vmrr`,** no `main` ni lo desplegado, y sin los cambios sin commitear.

Usar la fecha de commit en lugar de la de autor sí cambiaría el corte 2026-07-31, porque los commits `6b255ec` y `ffcb0ec` tienen fecha de autor del 2026-07-25 y fecha de commit del 2026-08-28 por un rebase, pero no el de 2026-08-31.

## 2. Retrabajo aproximado

Criterios:

- **Agrupación:** por mes (`YYYY-MM`) de la fecha de autor, con `--no-merges`.
- **Regla de prefijo:** un commit es `fix` si su asunto empieza literalmente por `fix` (`^fix`) y `feat` si empieza por `feat` (`^feat`), sin distinguir el ámbito entre paréntesis y respetando mayúsculas y minúsculas.
- **Fórmula:** `fix / (feat + fix)`.

| Mes | `fix` | `feat` | Muestra (`feat` + `fix`) | Commits del mes | `fix / (feat + fix)` |
|---|---|---|---|---|---|
| 2026-07 | 3 | 1 | 4 | 16 | 3/4 = 75 % |
| 2026-08 | 2 | 3 | 5 | 32 | 2/5 = 40 % |
| 2026-09 | 0 | 0 | 0 | 13 | 0/0, sin definir |
| 2026-10 | 3 | 12 | 15 | 35 | 3/15 = 20 % |
| 2026-11 | 0 | 1 | 1 | 3 | 0/1 = 0 % |

### Comando exacto

```bash
git log HEAD --no-merges --date=format:%Y-%m --format='%ad %s' \
  | awk '{m=$1; s=substr($0,9)} s~/^fix/{f[m]++} s~/^feat/{t[m]++} {a[m]++} END{for(k in a) printf "%s fix=%d feat=%d total=%d\n",k,f[k],t[k],a[k]}' | sort
```

### Qué invalidaría estas cifras

- **La muestra es mínima.** Solo 25 de los 99 commits sin merge entran en la fórmula, y ningún mes pasa de 15.
- **El prefijo lo elige quien escribe el mensaje y nadie lo comprueba.** Hay asuntos sin prefijo convencional: dos `s2/end:` y uno `final`.
- **Un `fix` no siempre corrige código del proyecto.** `5244a47` fija una dependencia, `775c1ff` es configuración de formateo y `b3cea08` arregla un script de carga de datos.
- **El `fix` y el `feat` que corrige pueden caer en meses distintos.**
- **Un squash o un rebase cambian el número de commits** sin cambiar el trabajo.
- **Es retrabajo de commits, no de despliegues.**

## 3. Cinco métricas DORA

Lo que hay en el repositorio:

- **Git registra cuándo se escribe y se confirma un cambio.** No registra pushes ni despliegues.
- **`.github/workflows/ci.yml` describe el despliegue, pero no lo registra.** Según sus líneas 22-26, Railway despliega la API tras un push a `main` cuando el CI pasa. Los registros de las ejecuciones y de los despliegues viven en GitHub Actions y en Railway, fuera del repositorio.
- **Hay una sola incidencia escrita,** `docs/incidencias/INC-0412-tareas-que-no-salen.md`. Tiene la fecha de apertura (2026-10-01, sin hora) y el estado «sin reproducir». No tiene hora de inicio, no tiene cierre y no enlaza con ningún despliegue.

| Métrica | (i) ¿Calculable con este repo? | (ii) Valor o motivo exacto | (iii) Dato que falta y quién debería registrarlo |
|---|---|---|---|
| Frecuencia de despliegue | No | Ningún fichero ni referencia de git registra un despliegue a producción. | Una entrada por despliegue con fecha, hora y SHA desplegado (por ejemplo, una etiqueta git por despliegue o un registro que escriba el pipeline). La debe registrar quien mantiene `ci.yml` y el servicio `api` de Railway (`.railway/`). |
| Tiempo de entrega de cambios | No | Git tiene la hora de cada commit, pero no la hora en que ese commit llegó a producción. | El mismo registro de despliegues con su SHA, para enlazar cada commit con el primer despliegue que lo contiene. Lo mismo: quien mantiene `ci.yml` y Railway. |
| Tasa de fallo de cambios | No | No hay lista de despliegues ni marca de cuáles provocaron un fallo. INC-0412 no enlaza con ninguno. | Por cada despliegue, si causó un fallo en producción (rollback, hotfix o incidencia), con su SHA. Lo debe registrar quien abre las incidencias en `docs/incidencias/` (INC-0412 la abrió soporte). |
| Tiempo de recuperación de un despliegue fallido | No | La única incidencia no tiene hora de inicio ni de recuperación. | Por cada fallo, la fecha y hora de inicio y de recuperación. Lo debe registrar quien abre y cierra las incidencias en `docs/incidencias/`. |
| Tasa de retrabajo de despliegues | No | No hay despliegues registrados ni marca de cuáles fueron no planificados por una incidencia. El apartado 2 mide commits, no despliegues. | Por cada despliegue, si fue no planificado y qué incidencia lo provocó. Lo debe registrar quien despliega, en el mismo registro de despliegues. |
