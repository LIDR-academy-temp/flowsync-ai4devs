# Línea de partida

Medición del 2026-12-02 sobre **el historial de git local y nada más**: ni GitHub, ni GitHub Actions, ni Railway, ni Jira, ni la telemetría. No hay conclusión sobre si el proyecto va bien o mal, y lo que no se puede calcular se queda sin calcular.

## Alcance y advertencias que afectan a todas las cifras

| Dato | Valor |
|---|---|
| Referencia medida | `HEAD` = rama `adopcion-MC` |
| Commits en `HEAD` | 104 (99 sin merges, 5 merges) |
| Commits en alguna rama local pero **no** en `HEAD` | 96 |
| `main` | 5 commits; `HEAD` está 99 por delante y 0 por detrás |
| Rango de fechas de autor | 2026-07-13 → 2026-11-25 |
| Autores | 8 identidades, ninguna del operador de esta medición |

```bash
git rev-parse --abbrev-ref HEAD
git rev-list --count HEAD && git rev-list --count --merges HEAD
git rev-list --count --branches --not HEAD
git rev-list --count main..HEAD && git rev-list --count HEAD..main
```

Lo que invalida *todo* el documento de golpe:

- **El historial es una rama de un repo de curso, no la historia de un producto.** Hay 96 commits en otras ramas locales que no entran en ninguna cifra. Medir `main` (5 commits) daría otros números; medir la unión de todas las ramas, otros.
- **Reescrituras de historia.** Las ramas de curso (`sN/start`, `sN/end`) se fabrican por rebase y squash. Un squash funde N commits en 1 y cancela las líneas que se añadieron y se borraron en medio: todas las cuentas de commits y de líneas bajan sin que baje el trabajo.
- **Los 5 merges aportan 0 líneas** a cualquier cuenta basada en `--numstat` (git no desglosa merges si no se le pide con `-m`). Comprobado que ninguna línea viva hoy se atribuye a un merge, así que en el apartado 1 no resta; en una historia con merges de conflicto resuelto sí restaría.
- **Un renombrado cuenta como alta completa** y los binarios no cuentan nada, en todas las cifras de líneas.

---

## 1. Supervivencia del código

Rutas medidas: `backend/app`, `backend/database`, `backend/start`, `frontend/src`. 91 ficheros vivos, 6 590 líneas vivas hoy.

**Líneas añadidas** = suma de la columna de altas de `--numstat` de los commits cuya fecha de autor es igual o anterior al corte, restringido a esas rutas.
**Líneas que siguen hoy** = líneas de `HEAD` que `git blame` atribuye a un commit cuya fecha de autor es igual o anterior al corte.

### Por fecha de autor

| Corte | Añadidas | Siguen hoy | Proporción | Muestra |
|---|---|---|---|---|
| 2026-07-31 | 2 096 | 1 671 | **79,7 %** | 3 commits |
| 2026-08-31 | 4 139 | 3 676 | **88,8 %** | 13 commits |

Para contexto, sin que sea una de las dos cifras pedidas: las 3 676 líneas vivas del corte de agosto son el 55,8 % de las 6 590 líneas vivas hoy en esas rutas. Reparto de las vivas: `frontend/src` 3 113, `backend/app` 1 822, `backend/database` 1 455, `backend/start` 200.

```bash
# añadidas por corte (fecha de autor)
git log --date=short --pretty=format:'C %H %ad %cd' --numstat \
    -- backend/app backend/database backend/start frontend/src \
| awk '/^C /{ad=$3;next} /^[0-9]/{if(ad<="2026-07-31")a7+=$1; if(ad<="2026-08-31")a8+=$1} \
       END{print a7, a8}'

# líneas vivas y a qué commit las atribuye blame
git log --date=short --pretty=format:'%H %ad %cd' > map.txt
git ls-files backend/app backend/database backend/start frontend/src \
| while IFS= read -r f; do
    git blame --line-porcelain -- "$f" \
    | awk '/^[0-9a-f]{40} [0-9]+ [0-9]+/{print $1}'
  done > blame.txt
awk 'NR==FNR{ad[$1]=$2;next}{if(ad[$1]<="2026-07-31")a7++; if(ad[$1]<="2026-08-31")a8++} \
     END{print a7, a8}' map.txt blame.txt
```

### ¿Cambia con la fecha de commit?

Sí, en el corte de julio. En el de agosto, no cambia nada.

| Corte | Criterio | Añadidas | Siguen hoy | Proporción | Muestra |
|---|---|---|---|---|---|
| 2026-07-31 | fecha de autor | 2 096 | 1 671 | 79,7 % | 3 commits |
| 2026-07-31 | fecha de commit | 876 | 464 | **53,0 %** | 1 commit |
| 2026-08-31 | fecha de autor | 4 139 | 3 676 | 88,8 % | 13 commits |
| 2026-08-31 | fecha de commit | 4 139 | 3 676 | 88,8 % | 13 commits |

La causa es concreta y son dos commits:

```
ffcb0ec ad=2026-07-25 cd=2026-08-28 fix(frontend): no cierres la sesión por un corte de red
6b255ec ad=2026-07-25 cd=2026-08-28 feat(frontend): implementa registro, login y perfil protegido
c1975a1 ad=2026-07-13 cd=2026-07-13 chore: base FlowSync — AdonisJS 7 API starter + React 19
```

Los dos primeros se escribieron en julio y aterrizaron en el historial 34 días después, así que por fecha de commit caen fuera del corte de julio: se van 1 220 líneas añadidas y 1 207 de las que siguen vivas, y la proporción pasa del 79,7 % al 53,0 %. En el corte de agosto los dos criterios seleccionan los mismos 13 commits y las cifras coinciden exactamente.

```bash
git log --date=short --pretty=format:'%h ad=%ad cd=%cd %s' \
    -- backend/app backend/database backend/start frontend/src | awk '$2<="ad=2026-07-31"'

# desfase autor -> commit en todo el historial
git log --no-merges --pretty=format:'%at %ct' \
| awk '{d=int(($2-$1)/86400); n++; if(d>0)p++; if(d>mx)mx=d; s+=d} \
       END{printf "n=%d  con desfase=%d  medio=%.2f d  max=%d d\n", n, p, s/n, mx}'
# n=99  con desfase=19  medio=4,29 d  max=33 d
```

### Qué invalida estas cifras

- **`blame` no mide supervivencia de la línea, mide quién la tocó la última.** Una línea escrita en julio y reindentada en octubre cuenta como muerta; una línea añadida en julio que nadie ha mirado cuenta como viva aunque el fichero esté sin usar. Un `prettier --write` masivo, un renombrado de variable o un cambio de comillas hunde la proporción sin que se haya reescrito nada. No he usado `-w` ni `-M`/`-C`, que la subirían al ignorar espacios y seguir el código movido entre ficheros.
- **La muestra de julio son 3 commits, y uno de ellos es el *scaffolding* inicial** (`c1975a1`, el starter de AdonisJS + React). La proporción del corte de julio es, en buena parte, la supervivencia de una plantilla que nadie tenía intención de reescribir. Con n=3 (o n=1 por fecha de commit) un solo commit mueve la cifra decenas de puntos.
- **`backend/database` incluye `schema.ts`, que es autogenerado** (86 líneas vivas): no lo escribió nadie y su supervivencia depende de las migraciones, no de decisiones de diseño.
- **Las dos cifras se restringen a ficheros que hoy existen.** Un directorio borrado entero aporta altas al numerador de «añadidas» y cero al de «siguen hoy»; `git ls-files` no lo ve.
- **El desfase autor→commit no es un defecto de los datos, es el dato.** Si el flujo cambia a rebase o cherry-pick sistemático, la fecha de autor se conserva y la de commit se reescribe, y la comparación entre ambos criterios deja de significar «cuánto tardó en aterrizar».

---

## 2. Retrabajo aproximado

Proporción de `fix` sobre `feat` + `fix`, por el prefijo del mensaje (convención de *conventional commits*) y la fecha de autor. Sin merges.

| Mes | `feat` | `fix` | Muestra (feat+fix) | Proporción `fix` |
|---|---|---|---|---|
| 2026-07 | 1 | 3 | 4 | 75,0 % |
| 2026-08 | 3 | 2 | 5 | 40,0 % |
| 2026-09 | 0 | 0 | 0 | sin dato |
| 2026-10 | 12 | 3 | 15 | 20,0 % |
| 2026-11 | 1 | 0 | 1 | 0,0 % |
| **Total** | **17** | **8** | **25** | **32,0 %** |

```bash
git log --no-merges --date=format:'%Y-%m' --pretty=format:'%ad|%s' \
| awk -F'|' '{m=$1; s=$2
    if (s ~ /^fix(\([^)]*\))?!?:/) fix[m]++
    else if (s ~ /^feat(\([^)]*\))?!?:/) feat[m]++
    meses[m]=1}
  END{for(m in meses){f=fix[m]+0;t=feat[m]+0;d=f+t
    printf "%s feat=%d fix=%d n=%d %s\n", m, t, f, d, (d?sprintf("%.1f%%",100*f/d):"sin dato")}}' \
| sort
```

Los 8 `fix`, enteros, porque con esta muestra la cifra no se entiende sin ellos:

```
2026-10-28 fix(backend): fija jsonschema a 1.4.1 para que ace vuelva a cargar los comandos de commands/
2026-10-09 fix(tasks): una tarea hecha no vence y la fecha leída de la base se trata como día
2026-10-02 fix(db): make copia-produccion vuelve a cargar la copia cuando la base ya impone RF-8
2026-08-20 fix(tasks): dejar de publicar el email del responsable en la lista
2026-08-13 fix(setup): no formatear database/schema.ts, que es generado
2026-07-25 fix: cierra ambos servidores cuando uno de los dos se cae
2026-07-25 fix(frontend): no cierres la sesión por un corte de red
2026-07-24 fix(backend): repo utilizable tras clone en limpio
```

### Qué invalida estas cifras

- **La muestra es 25 de los 99 commits sin merge: el 25 %.** Los otros 74 quedan fuera por prefijo: `docs` 40, `chore` 20, `ci` 4, `test` 3, `refactor` 3, sin prefijo 3, `style` 1. Un arreglo que se commiteó como `refactor`, `chore` o sin prefijo no está contado.

  ```bash
  git log --no-merges --pretty=format:'%s' \
  | sed -E 's/^([a-zA-Z]+)(\(.*\))?!?:.*/\1/; t; s/.*/SIN-PREFIJO/' | sort | uniq -c | sort -rn
  ```
- **Los meses con n≤5 no soportan una proporción.** Julio es 3 de 4 y noviembre es 0 de 1; un commit de diferencia los mueve 20-25 puntos. Septiembre no tiene ni un `feat` ni un `fix`: la celda está vacía, no es un 0 %.
- **El prefijo es una declaración de quien commitea, no un hecho.** Mide etiquetado, no retrabajo: `fix(setup)`, `fix(backend): repo utilizable tras clone en limpio` y `fix(backend): fija jsonschema a 1.4.1` arreglan el entorno de desarrollo, no funcionalidad entregada; `fix(tasks): dejar de publicar el email del responsable` es una fuga de datos. Tratarlos como la misma unidad es lo que hace la cifra «aproximada».
- **Un `fix` no dice qué arregla ni cuánto costó.** Ocho commits de una línea y ocho de mil días cuentan igual. Y nada ata un `fix` al `feat` que lo causó: no se puede saber si el retrabajo es del mes en que aparece.
- **El denominador premia dividir.** Partir una funcionalidad en seis `feat` baja la proporción sin arreglar nada; juntarla en uno la sube.

---

## 3. Las cinco métricas DORA

Ninguna de las cinco se puede calcular con este repositorio. El historial de git registra *cuándo se escribió y se commiteó código*; las cinco métricas DORA necesitan saber *cuándo ese código llegó a producción y qué pasó entonces*, y eso no está aquí. No hay ni una etiqueta (`git tag` no devuelve nada), `main` tiene 5 commits y el despliegue vive fuera: `ci.yml` tiene un trabajo `infra-apply` que aplica un plan de Railway al fusionar un pull request, y el registro de esas ejecuciones está en GitHub Actions y en Railway.

| Métrica | ¿Calculable aquí? | Qué falta | Quién tendría que empezar a guardarlo |
|---|---|---|---|
| **Frecuencia de despliegue** | No | Un evento por despliegue con marca de tiempo y resultado. En git no hay ninguna marca de despliegue: 0 etiquetas, y los merges a `main` del historial local son de ramas de curso, no de entregas. | Quien mantiene el *pipeline*: que `infra-apply` deje constancia en el repositorio al terminar — una etiqueta anotada por despliegue (`deploy/<fecha>-<sha>`) o una línea por despliegue en un fichero versionado. Hoy esa información solo existe en el historial de ejecuciones de GitHub Actions y en Railway, que caducan y no se clonan. |
| **Tiempo de entrega de los cambios** (*lead time for changes*) | No | La marca de tiempo de despliegue de cada commit. Localmente solo se puede medir autor→commit (99 commits, media 4,29 días, máximo 33), que es el tiempo hasta entrar en el historial, **no** hasta producción. | El mismo registro de despliegues de la fila anterior: con el sha desplegado y su hora, el tiempo de entrega sale de restar `%at`. Sin el sha no sirve de nada. |
| **Tasa de fallo de los cambios** (*change failure rate*) | No | Dos cosas: el denominador (despliegues) y el numerador (qué despliegues degradaron el servicio). No hay vuelta atrás identificable en git ni nada que ate `docs/incidencias/INC-0412-tareas-que-no-salen.md` a un despliegue. | Quien atiende las incidencias: que cada documento de `docs/incidencias/` declare en una cabecera fija el despliegue o el sha que la provocó y si hizo falta volver atrás. Y quien mantiene el *pipeline*, el denominador. |
| **Tiempo de recuperación de un despliegue fallido** (*failed deployment recovery time*) | No | Hora de detección y hora de restablecimiento de cada incidencia. El único documento de incidencia es prosa, sin esas dos marcas de tiempo, y la fecha del commit que lo añadió no es ninguna de las dos. | Quien atiende las incidencias: dos campos obligatorios con fecha y hora, detección y restablecimiento, en la cabecera de cada `INC-*`. Guardados en el repositorio son auditables; en un chat, no. |
| **Fiabilidad** (*reliability*, la quinta desde 2024) | No | La medición del indicador que ya está definido en `docs/slo/api.md` (peticiones a `/api/v1/tasks` con código < 500 y menos de 500 ms, sobre el total, ventana móvil de 28 días). El objetivo está escrito; el valor no se ha medido nunca, y el propio documento dice que el volumen de 20 000 peticiones de la ventana es un supuesto pendiente de sustituir por el real. | Quien opera el *backend* instrumentado con OpenTelemetry: hace falta un destino donde los tramos se queden y se puedan consultar, y dejar en el repositorio la lectura del indicador por ventana. Git no es el sitio donde se guarda esto. |

### Qué invalida esta tabla

- **Un «no calculable» puede dejar de serlo sin que cambie el repositorio**: basta con que alguien dé acceso a GitHub Actions, a Railway o al destino de la telemetría. La restricción es «solo historial local», no una propiedad del proyecto.
- **Si se empieza a etiquetar los despliegues a partir de hoy, las cuatro primeras métricas arrancan en la fecha del primer registro**, no en 2026-07. Lo anterior no se puede reconstruir.
- **Un registro de despliegues escrito a mano mide quién se acuerda de escribirlo.** Solo sirve si lo deja el propio *pipeline*, como efecto de desplegar y no como tarea aparte.
