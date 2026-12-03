# SLO de la API de tareas

Objetivo de nivel de servicio (SLO) de las rutas de tareas de la API de FlowSync. Se mide con los tramos
de servidor que exporta el backend (OpenTelemetry, `service.name = flowsync-api`).

## Alcance

**Dentro:** todas las rutas que empiezan por `/api/v1/tasks`: listar, crear, ver, borrar, papelera
(`/trash`, `/:id/restore`), estado (`/:id/status`), vencimiento (`/:id/due-date`) y comentarios
(`/:id/comments`).

**Fuera** (no cuentan ni a favor ni en contra): todo lo que no sea `/api/v1/tasks`, es decir
`/api/v1/auth/signup`, `/api/v1/auth/login`, `/api/v1/account/profile`, `/api/v1/account/logout` y la
raíz `/`. Si hace falta medirlas, cada una necesita su propio objetivo y su propio presupuesto: el de
este documento no las cubre. En las trazas de prueba, el registro (`signup`) fue la petición más lenta
(252 ms), y este SLO no la vigila.

## Indicador (SLI)

Fracción de peticiones a las rutas de tareas que responden bien y rápido:

```
SLI = peticiones buenas / peticiones válidas
```

- **Denominador (válidas):** peticiones cuyo tramo de servidor (`Kind: Server`) tiene `http.route` que
  empieza por `/api/v1/tasks`.
- **Numerador (buenas):** las válidas con `http.response.status_code` **inferior a 500** y **duración del
  tramo inferior a 500 ms**.

Una respuesta 4xx (por ejemplo, un 401 sin sesión o un 422 de validación) cuenta como buena: es el
cliente quien se equivoca, no el servicio. Una 5xx, o cualquier respuesta que tarde 500 ms o más, cuenta
como mala.

## Objetivo

**SLI ≥ 99 %** en una **ventana móvil de 28 días**.

## Presupuesto de error

El presupuesto es lo que sobra hasta el 100 %: el 1 % de las peticiones válidas de la ventana pueden
incumplir el indicador.

```
presupuesto = (1 − 0,99) × peticiones válidas de la ventana
            = 0,01 × 20.000
            = 200 peticiones malas en 28 días
```

**20.000 peticiones es un volumen supuesto**, no medido. Cuando haya tráfico real se sustituye por el
recuento real de la ventana (el presupuesto sigue siendo el 1 % de ese número). Con ese volumen supuesto,
200 peticiones malas en 28 días son unas 7 al día.

## Alerta

Una sola alerta, y sobre lo que percibe quien usa la aplicación (peticiones de tareas lentas o con error),
no sobre una causa interna (CPU, memoria, conexiones a la base de datos). La causa se busca después, en las
trazas.

> **Se agota el presupuesto de error de tareas.** Se dispara cuando el ritmo de consumo del presupuesto
> indica que se agotará antes de que acabe la ventana de 28 días.

El ritmo de consumo (*burn rate*) es cuántas veces más deprisa que lo permitido se gastan las peticiones
malas:

```
burn rate = (peticiones malas / peticiones válidas) en las últimas 6 h / 0,01
```

Con burn rate = 1 el presupuesto dura justo los 28 días; con 6 se agotaría en unos 4,7 días. **Umbral: burn
rate ≥ 6 sostenido durante 6 horas.** Se elige una ventana larga porque con el volumen supuesto
(unas 30 peticiones por hora) una ventana corta se dispararía con una sola petición mala; el umbral y la
ventana se reajustan con el volumen real.

## Lo que este documento todavía no puede hacer

Hoy las trazas van a un recolector de desarrollo cuyo exportador (`debug`) solo las escribe en sus
registros: no guarda nada y no calcula ningún porcentaje. El SLI y la alerta están definidos, pero para
medirlos hace falta un destino que almacene las trazas o métricas derivadas de ellas.
