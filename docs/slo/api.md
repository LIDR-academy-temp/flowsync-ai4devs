# SLO de la API de tareas (`/api/v1/tasks`)

Objetivo de nivel de servicio (Service Level Objective, SLO) de las rutas de tareas del backend de FlowSync. Redactado el 2026-12-18 y revisado el 2026-12-28.

## Resumen

| | |
|---|---|
| **Indicador (SLI)** | Fracción de peticiones a las rutas de tareas contestadas con código < 500 y en < 500 ms |
| **Objetivo** | 99 % en una ventana móvil de 28 días |
| **Presupuesto de error** | 1 % de las peticiones de la ventana: **200 peticiones malas** con el volumen **supuesto** de 20.000 |
| **Alerta** | Una sola: salta cuando el ritmo de gasto agotaría el presupuesto antes de que cierre la ventana (ritmo > 1) |
| **Fuera** | La búsqueda de tareas por parecido: depende de un proveedor externo y tendrá su propio SLO |

## Alcance

### Dentro

Estas diez rutas, tal como están hoy en `backend/start/routes.ts`. La columna de la derecha es el valor de `http.route` que registra la instrumentación, y lo que usan las consultas:

| Método | Ruta | `http.route` |
|---|---|---|
| GET | `/api/v1/tasks` | `/api/v1/tasks` |
| POST | `/api/v1/tasks` | `/api/v1/tasks` |
| GET | `/api/v1/tasks/trash` | `/api/v1/tasks/trash` |
| GET | `/api/v1/tasks/:id` | `/api/v1/tasks/:id` |
| DELETE | `/api/v1/tasks/:id` | `/api/v1/tasks/:id` |
| POST | `/api/v1/tasks/:id/restore` | `/api/v1/tasks/:id/restore` |
| PATCH | `/api/v1/tasks/:id/status` | `/api/v1/tasks/:id/status` |
| PUT | `/api/v1/tasks/:id/due-date` | `/api/v1/tasks/:id/due-date` |
| GET | `/api/v1/tasks/:id/comments` | `/api/v1/tasks/:id/comments` |
| POST | `/api/v1/tasks/:id/comments` | `/api/v1/tasks/:id/comments` |

El SLO las nombra una a una (lista blanca), no filtra por el prefijo `/api/v1/tasks`. Una ruta nueva **no entra sola**: se añade a esta tabla y a `RUTAS_SLO` (abajo) en el mismo cambio que la crea, y quien revisa decide si debe entrar.

### Fuera: búsqueda de tareas por parecido

La búsqueda de tareas por parecido (por significado, no por texto exacto) **no forma parte de este SLO**, aunque se publique bajo `/api/v1/tasks/…`.

- **Por qué.** Su latencia y sus errores dependen de un proveedor externo, el que calcula la representación del texto, y no solo de FlowSync. Un tropiezo del proveedor gastaría el presupuesto de las rutas de tareas sin que el equipo pueda hacer nada en su código. Además, una sola llamada de ida y vuelta al proveedor ya puede pasar de 500 ms, así que el umbral de este SLO no le vale.
- **Qué necesita.** Su propio SLO, con un umbral de latencia y un objetivo acordes al proveedor y al contrato que se tenga con él.
- **Cómo queda fuera.** Hoy no existe ninguna ruta de búsqueda en `backend/start/routes.ts`. Cuando exista, por ejemplo como `/api/v1/tasks/search`, no hay que hacer nada para excluirla: no está en la lista blanca. Por eso el SLO no filtra por prefijo.

## Indicador (SLI)

> **Fracción de peticiones a las rutas de la lista contestadas con un código menor de 500 y en menos de 500 milisegundos.**

### Qué registra la instrumentación

El backend está instrumentado con `@adonisjs/otel` (`backend/config/otel.ts`). Por cada petición HTTP que atiende, la instrumentación de servidor HTTP de OpenTelemetry anota una observación en el histograma **`http.server.request.duration`** (segundos). Cada observación lleva estos atributos:

| Atributo | Qué es | Etiqueta en Prometheus |
|---|---|---|
| `http.route` | Plantilla de la ruta (`/api/v1/tasks/:id`, nunca el id real) | `http_route` |
| `http.response.status_code` | Código de la respuesta | `http_response_status_code` |
| (el valor observado) | Duración de la petición, en segundos | cubo `le` del histograma |

El histograma se exporta a Prometheus como la familia **`http_server_request_duration_seconds`**:

- `_count` cuenta todas las observaciones.
- `_bucket{le="X"}` cuenta las que duraron X segundos o menos.

Las dos llevan las etiquetas de la tabla y la del servicio, `service_name="flowsync-backend"`. Las tres etiquetas y el cubo `le="0.5"` se comprobaron en el Prometheus local el 2026-12-18.

### Denominador y numerador

Definiciones comunes:

```
RUTAS_SLO = /api/v1/tasks | /api/v1/tasks/trash | /api/v1/tasks/:id | /api/v1/tasks/:id/restore
          | /api/v1/tasks/:id/status | /api/v1/tasks/:id/due-date | /api/v1/tasks/:id/comments
```

| | Definición sobre lo que registra la instrumentación |
|---|---|
| **Denominador:** peticiones válidas | Observaciones de `http.server.request.duration` con `http.route` ∈ `RUTAS_SLO`, con cualquier código y duración |
| **Numerador:** peticiones buenas | Las del denominador con `http.response.status_code` < 500 **y** duración < 0,5 s |
| **SLI** | numerador / denominador |

Cómo se clasifica cada respuesta:

- **Buena:** cualquier 2xx, 3xx o 4xx que salga a tiempo. Un 401 sin token, un 404 de una tarea que no existe o un 422 de validación son la API funcionando bien: el fallo es de quien llama.
- **Mala:** cualquier 5xx, aunque sea rápido. Y cualquier respuesta lenta (500 ms o más), aunque sea un 200.

Las métricas no se muestrean. Las trazas sí pueden muestrearse (`samplingRatio`). Por eso el SLI sale del histograma, no de contar trazas.

**Frontera de 500 ms.** El histograma no distingue «menos de 500» de «500 o menos»: el cubo `le="0.5"` cuenta las de **0,5 s o menos**. Una petición de exactamente 500 ms cuenta como buena. La diferencia es de una frontera y se acepta.

**Hueco conocido.** Una petición que no llega a contestarse no deja observación y no entra en el denominador: proceso caído, colgado o sin arrancar. **Una caída total no gasta presupuesto.** Cerrarlo pide una sonda externa contra estas rutas cuyas peticiones fallidas cuenten como malas, y queda pendiente.

### Consultas (PromQL)

Denominador en una ventana `W`:

```promql
sum(increase(http_server_request_duration_seconds_count{
  service_name="flowsync-backend",
  http_route=~"/api/v1/tasks|/api/v1/tasks/trash|/api/v1/tasks/:id|/api/v1/tasks/:id/(restore|status|due-date|comments)"
}[W]))
```

Numerador en la misma ventana:

```promql
sum(increase(http_server_request_duration_seconds_bucket{
  service_name="flowsync-backend",
  http_route=~"/api/v1/tasks|/api/v1/tasks/trash|/api/v1/tasks/:id|/api/v1/tasks/:id/(restore|status|due-date|comments)",
  http_response_status_code!~"5..",
  le="0.5"
}[W]))
```

Prometheus ancla los regex por los dos lados: `/api/v1/tasks` no casa con `/api/v1/tasks/search`.

Para el SLO, `W = 28d`. La alerta usa ventanas más cortas.

## Objetivo

> **El 99 % de las peticiones válidas son buenas, sobre una ventana móvil de 28 días.**

- **Móvil:** en cada momento se miran los 28 días inmediatamente anteriores, no un mes natural. No hay «reinicio» el día 1.
- **28 días** son cuatro semanas exactas: cada ventana tiene los mismos lunes y los mismos fines de semana, así que dos ventanas se pueden comparar.

## Presupuesto de error

El presupuesto es lo que el objetivo deja fallar: **el 1 % de las peticiones válidas de la ventana** (100 % − 99 %).

> **El volumen de 20.000 peticiones en 28 días es un supuesto**, no una medida: hoy no hay tráfico de producción instrumentado. Se sustituirá por el volumen real de una ventana completa de 28 días en cuanto haya telemetría de producción. Con él cambian las cifras en peticiones; el 1 % no cambia.

| Concepto | Cálculo | Valor (volumen supuesto) |
|---|---|---|
| Peticiones válidas en la ventana | **supuesto** | 20.000 |
| Buenas exigidas (99 %) | 20.000 × 0,99 | 19.800 |
| **Presupuesto de error** | 20.000 × 0,01 | **200 peticiones malas** |
| Media de peticiones | 20.000 / 28 días | ≈ 714 al día, ≈ 30 a la hora |
| Gasto sostenible | 200 / 28 días | ≈ 7,1 malas al día, ≈ 0,3 a la hora |

Con ese volumen, la petición mala número 201 dentro de una misma ventana de 28 días incumple el SLO.

### Qué se hace con él

- **Queda presupuesto:** se despliega con normalidad.
- **Se ha gastado más de la mitad (más de 100 malas en la ventana):** los cambios que toquen estas rutas, sus consultas o la base llevan una revisión explícita de rendimiento antes de desplegar.
- **Agotado:** se congelan los cambios funcionales sobre estas rutas. Solo entran correcciones de fiabilidad o de rendimiento, hasta que la ventana vuelva a tener menos de 200 malas.

## Alerta

Hay **una sola alerta**, y es un **síntoma que nota quien usa la aplicación**: peticiones suyas que fallan con un 5xx o que tardan medio segundo o más. No hay alertas por causas como CPU, memoria, conexiones a la base o reinicios. Esas señales sirven para investigar cuando la alerta ya ha saltado. Si un síntoma no llega a quien usa la aplicación, no despierta a nadie.

### Cuándo salta

**Cuando el ritmo de gasto del presupuesto lo agotaría antes de que cierre la ventana.**

El **ritmo de gasto** (*burn rate*) es la fracción de peticiones malas dividida por la fracción permitida (0,01):

```
ritmo = (1 − numerador / denominador) / 0,01
```

- **Ritmo 1:** el presupuesto dura exactamente los 28 días de la ventana (≈ 7,1 malas al día con el volumen supuesto).
- **Ritmo > 1:** a ese paso, las 200 malas se acaban antes de que cierren los 28 días. Con ritmo 2 duran 14 días; con ritmo 28, uno solo.

La condición de la alerta es, por tanto, **ritmo > 1**. Se mide en dos ventanas a la vez, y las dos deben superarlo:

| Ventana | Para qué |
|---|---|
| **6 h** (≈ 180 peticiones con el volumen supuesto) | Que el ritmo alto se sostenga y no sea una petición suelta. Con 6 h, hacen falta al menos 2 malas (> 1,8). |
| **30 min** | Que siga pasando **ahora**. Si el problema ya se arregló, la alerta se apaga en media hora y no sigue sonando por lo que pasó hace cinco horas. |

Sigue siendo una única alerta con una única condición (ritmo > 1). Las dos ventanas solo deciden cuándo esa condición es fiable.

### Regla (Prometheus)

```yaml
groups:
  - name: slo-api-tasks
    rules:
      - alert: TareasPresupuestoDeErrorSeAgotaAntesDeLaVentana
        expr: |
          (
            (1 - (
              sum(increase(http_server_request_duration_seconds_bucket{service_name="flowsync-backend", http_route=~"/api/v1/tasks|/api/v1/tasks/trash|/api/v1/tasks/:id|/api/v1/tasks/:id/(restore|status|due-date|comments)", http_response_status_code!~"5..", le="0.5"}[6h]))
              /
              sum(increase(http_server_request_duration_seconds_count{service_name="flowsync-backend", http_route=~"/api/v1/tasks|/api/v1/tasks/trash|/api/v1/tasks/:id|/api/v1/tasks/:id/(restore|status|due-date|comments)"}[6h]))
            )) / 0.01 > 1
          )
          and
          (
            (1 - (
              sum(increase(http_server_request_duration_seconds_bucket{service_name="flowsync-backend", http_route=~"/api/v1/tasks|/api/v1/tasks/trash|/api/v1/tasks/:id|/api/v1/tasks/:id/(restore|status|due-date|comments)", http_response_status_code!~"5..", le="0.5"}[30m]))
              /
              sum(increase(http_server_request_duration_seconds_count{service_name="flowsync-backend", http_route=~"/api/v1/tasks|/api/v1/tasks/trash|/api/v1/tasks/:id|/api/v1/tasks/:id/(restore|status|due-date|comments)"}[30m]))
            )) / 0.01 > 1
          )
        labels:
          slo: api-tasks
        annotations:
          summary: Las rutas de tareas fallan o van lentas a un ritmo que agota el presupuesto de error antes de 28 días
          description: >-
            Más del 1 % de las peticiones a /api/v1/tasks contestan con 5xx o tardan 500 ms o más,
            en las últimas 6 h y en los últimos 30 min. Ver docs/slo/api.md.
```

Sin tráfico en una ventana, el cociente no da número y la alerta no salta. Que nadie use la API no es un fallo que nadie note. Una caída total tampoco hace saltar esta alerta: es el hueco del SLI de arriba.

**Volumen bajo.** Con ≈ 30 peticiones a la hora, el umbral se cruza con muy pocas peticiones malas: 2 en 6 h, si además hay 1 en la última media hora. Es coherente con el presupuesto, que solo admite ≈ 7 al día. Cuando se conozca el volumen real, hay que revisar si las ventanas de 6 h y 30 min siguen siendo razonables.

## Dónde se mide

- **En desarrollo:** `make otel-up`, o `docker compose up -d observability`, que no toca las bases, levanta `grafana/otel-lgtm` (servicio `observability` de `compose.yaml`). El backend le manda la telemetría por OTLP/HTTP a `http://localhost:4318` (`OTEL_EXPORTER_OTLP_ENDPOINT`). Las consultas se ejecutan en Grafana (http://localhost:3000, *Explore → Prometheus*).
  - El contenedor no tiene volumen y el tráfico es el de una persona probando.
  - Sirve para comprobar que la medida funciona, con `[1h]` en lugar de `[28d]`. No sirve para dar el SLO por cumplido ni por incumplido.
  - La regla de alerta no está cargada en ese contenedor.
- **En producción:** el SLO solo tiene sentido con tráfico real y un almacén que retenga al menos 28 días, con la regla de alerta cargada y enviando avisos a quien está de guardia. Hoy la imagen de producción no define `OTEL_EXPORTER_OTLP_ENDPOINT` y el SDK no arranca (`enabled` en `backend/config/otel.ts`). Elegir ese destino, y con él sustituir el volumen supuesto por el real, queda pendiente.
