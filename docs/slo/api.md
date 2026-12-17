# SLO de la API de FlowSync

Objetivo de nivel de servicio de la API (`backend/`). Se mide solo con lo que la instrumentación
(`@adonisjs/otel`, `backend/config/otel.ts`) ya guarda de cada petición: **su ruta, su código de
respuesta y su duración**. Llega a Prometheus como el histograma
`http_server_request_duration_seconds` (`_bucket`, `_count`), con las etiquetas `http_route`,
`http_response_status_code` y `service_name="flowsync-backend"`. No hace falta instrumentar
nada más.

## Alcance

**Entra:** toda ruta bajo `/api/v1/` (`node ace list:routes`): registro, login, perfil, logout,
tareas, papelera, estado, fecha de vencimiento y comentarios.

**Queda fuera:**

| Qué | Por qué |
|---|---|
| `/`, `/health` | No las usa nadie del equipo: son sondas de la plataforma. Su éxito no dice nada de la experiencia. |
| `/api`, `/api.json`, `/api.yaml` | Documentación OpenAPI, para desarrolladores. |
| **La búsqueda de tareas por parecido** | Se deja fuera a propósito en esta versión. Hoy no tiene ruta (el PRD saca la búsqueda del MVP). Si se implementa, su ruta se añade al filtro de exclusión `http_route!~"..."` de las consultas de abajo. No entra en este objetivo ni gasta su presupuesto: su latencia, con cálculo de vectores, no se parece a la del resto de rutas y necesitaría su propio umbral. |

## Indicador (SLI)

Una petición es **buena** si el servidor la contestó **sin error propio** (código distinto de
`5xx`) y **en 500 ms o menos**.

```
                 peticiones a /api/v1/* con código < 500  Y  duración ≤ 0,5 s
SLI  =  ───────────────────────────────────────────────────────────────────────
                          todas las peticiones a /api/v1/*
```

- **Denominador:** todas las peticiones del alcance, con cualquier código.
- **Numerador:** las del denominador que, a la vez, no acabaron en `5xx` y tardaron 0,5 s o menos.
- **Las `4xx` cuentan como buenas.** Una contraseña mal escrita (`400`), un token caducado (`401`)
  o una tarea que ya no existe (`404`) son la API funcionando bien ante una petición que no
  puede servir. Contarlas como malas haría que el SLO midiera los errores de quien la usa.
- **Por qué 500 ms.** RNF-3 pide que las acciones propias se vean «sin espera perceptible», y
  el histograma tiene el límite `le="0.5"`, así que se mide sin interpolar. Por encima de medio
  segundo, crear una tarea o cambiar su estado ya se nota como espera.

En PromQL (exclusiones en `EXCL`):

```promql
# EXCL = '/|/health|/api|/api\\.json|/api\\.yaml'   (+ la ruta de la búsqueda por parecido, cuando exista)

# Numerador
sum(rate(http_server_request_duration_seconds_bucket{
  service_name="flowsync-backend", http_route=~"/api/v1/.*",
  http_response_status_code!~"5..", le="0.5"}[$__range]))

# Denominador
sum(rate(http_server_request_duration_seconds_count{
  service_name="flowsync-backend", http_route=~"/api/v1/.*"}[$__range]))
```

`http_route=~"/api/v1/.*"` ya deja fuera las rutas de la tabla. El filtro de exclusión solo hace
falta cuando la búsqueda por parecido tenga su ruta bajo `/api/v1/`.

## Objetivo y ventana

**El 99 % de las peticiones a la API son buenas, medido en una ventana móvil de 28 días.**

- **28 días** son cuatro semanas enteras: cada ventana tiene los mismos lunes y los mismos fines
  de semana, y el SLI no sube ni baja solo porque cambie la mezcla de días.
- **99 %** y no más: es un equipo de 10 personas, sin guardias y con una sola instancia. Con un
  objetivo más alto, cualquier despliegue gastaría el presupuesto entero.

## Presupuesto de error

El presupuesto es el 1 % de las peticiones de la ventana:

```
presupuesto  =  (1 − 0,99) × peticiones en 28 días
```

> **[SUPUESTO] Volumen: 100.000 peticiones cada 28 días.** Sale de la escala de RNF-5 (10 personas
> a la vez): 10 personas × 500 peticiones por día laborable × 20 días laborables. El frontend
> no consulta la API en bucle, así que el volumen depende de cuánto se use.
> **Este número es provisional: se sustituye por el real** en cuanto haya 28 días de tráfico,
> con:
>
> ```promql
> sum(increase(http_server_request_duration_seconds_count{
>   service_name="flowsync-backend", http_route=~"/api/v1/.*"}[28d]))
> ```

Con el supuesto, el presupuesto es de **1.000 peticiones malas cada 28 días**: unas 36 al día.
Es lo que se puede permitir que falle o tarde más de medio segundo sin incumplir el objetivo.
Cuando se cambie el volumen por el real, el presupuesto se recalcula con la misma fórmula. El
objetivo del 99 % no se toca.

## Alerta

Hay **una sola alerta**. Avisa por lo que nota la gente, no por lo que pasa por dentro: no hay
alertas de CPU, de memoria, de conexiones a la base ni de reinicios. Si algo de eso importa, se
notará en el síntoma.

### Texto de la alerta (lo que lee quien la recibe)

> **FlowSync falla o va lento para el equipo.** Desde hace al menos una hora, demasiadas acciones
> en FlowSync (entrar, ver la lista, crear una tarea, cambiar su estado) acaban en error o tardan
> más de medio segundo. A este ritmo, el margen de fallos de los 28 días se gastaría en menos de
> 2 días, mucho antes de que cierre la ventana.

### Condición

Se dispara cuando la **tasa de consumo** (*burn rate*) del presupuesto lo agotaría antes de
cerrar la ventana. La tasa de consumo es la fracción de peticiones malas dividida por la que
permite el objetivo (1 %). Con una tasa de 1, el presupuesto dura justo los 28 días. Con
cualquier tasa mayor que 1, se acaba antes.

No se avisa con una tasa de 1 porque, con este volumen, unas pocas peticiones malas seguidas
pasan de 1 sin que nadie lo note. Se avisa con una tasa de **14,4**: a ese ritmo, el presupuesto
de 28 días se acaba en menos de 2 días (28 / 14,4 ≈ 1,9), y en una hora se gasta un 2 % de él.
Para que un pico de unos segundos no la dispare, la misma tasa se exige a la vez en la última
hora y en los últimos 5 minutos. Es una sola regla, con una condición doble:

```promql
# tasa de consumo en una ventana W = (1 − buenas/todas en W) / 0,01
(
  1 - (
    sum(rate(http_server_request_duration_seconds_bucket{service_name="flowsync-backend",
        http_route=~"/api/v1/.*", http_response_status_code!~"5..", le="0.5"}[1h]))
    /
    sum(rate(http_server_request_duration_seconds_count{service_name="flowsync-backend",
        http_route=~"/api/v1/.*"}[1h]))
  )
) / 0.01 > 14.4
and
(
  1 - (
    sum(rate(http_server_request_duration_seconds_bucket{service_name="flowsync-backend",
        http_route=~"/api/v1/.*", http_response_status_code!~"5..", le="0.5"}[5m]))
    /
    sum(rate(http_server_request_duration_seconds_count{service_name="flowsync-backend",
        http_route=~"/api/v1/.*"}[5m]))
  )
) / 0.01 > 14.4
```

La alerta se apaga sola cuando la tasa de los últimos 5 minutos baja de 14,4. Así, quien la
recibe sabe enseguida si lo que hizo ha surtido efecto.

## Cómo verlo en local

`docker compose up -d observability` desde la raíz, el backend arrancado y Grafana en
<http://localhost:3000> → *Explore* → origen **Prometheus**. Pega allí las consultas de arriba.
