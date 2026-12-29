# Prompts

Aquí van **todos los prompts que lanzaste** para hacer el ejercicio, en el orden en que los
lanzaste, con el modelo y la herramienta de cada uno.

Esto no es papeleo. Lo que se revisa es **cómo pediste las cosas**, no solo lo que salió: un
resultado flojo con un prompt bueno y un resultado flojo con un prompt vago necesitan feedback
distinto, y sin este archivo no se distinguen.

## Cómo rellenarlo

- Un apartado `## Prompt N` por cada prompt.
- **Pega el prompt tal cual lo lanzaste**, dentro del bloque de código, aunque ocupe diez líneas
  y aunque tenga faltas. No lo reescribas para que quede bien: el que arreglaste mentalmente
  después no es el que lanzaste.
- Incluye también los que **no funcionaron**. Suelen ser los más útiles de leer.
- `Modelo` y `Herramienta` en todos. Si cambiaste de una a otra a mitad, se nota aquí.

Borra el ejemplo de abajo cuando escribas el primero.

---

## Prompt 1

**Modelo:** Opus 5.5
**Herramienta:** Claude Code

```
Instrumenta el backend con el estándar abierto de observabilidad, mándalo a un destino que corre en tu propia máquina, comprueba que una petición tuya llega como traza, y escribe el objetivo de nivel de servicio de la API con su ventana y su presupuesto.

La unidad de trabajo es una y está nombrada: el backend de FlowSync (backend/), instrumentado con el paquete oficial del framework, @adonisjs/otel, que se instala con node ace add @adonisjs/otel desde backend/ y no con npm install; exportando al destino local grafana/otel-lgtm, levantado como un servicio más de compose.yaml; y un objetivo de nivel de servicio (Service Level Objective, SLO) escrito en docs/slo/api.md para las rutas de /api/v1/tasks, con estos números y no otros:

el indicador (Service Level Indicator, SLI): la fracción de peticiones a esas rutas contestadas con un código menor de 500 y en menos de 500 milisegundos;

el objetivo: el 99% de esa fracción, sobre una ventana móvil de 28 días;

el presupuesto de error en peticiones, no solo en porcentaje, calculado para un volumen supuesto de 20.000 peticiones en la ventana.
```

**Qué salió:** Funcionó a la primera.

---

## Prompt 2

**Modelo:** Opus 5.5
**Herramienta:** Claude Code

```
Instrumenta el backend con el paquete oficial y que añada a compose.yaml un servicio llamado observability con la imagen grafana/otel-lgtm, publicando el 3000 (la interfaz), el 4317 y el 4318 (la recepción). El nombre del servicio importa: docker compose up -d observability es lo que lo levanta solo a él, sin tocar las bases de datos.
```

**Qué salió:** Funcionó a la primera.

---

## Prompt 3

**Modelo:** Opus 5.5
**Herramienta:** Claude Code

```
Escribe el SLO de la API en docs/slo/api.md para las rutas /api/v1/tasks. SLI: fracción de peticiones con código menor de 500 y duración menor de 500 ms, con numerador y denominador definidos a partir de la ruta, el código y la duración que ya registra la instrumentación. Objetivo: 99 % en una ventana móvil de 28 días. Calcula el presupuesto de error en peticiones para un volumen supuesto de 20.000, e indica que ese volumen es un supuesto que se sustituirá por el real. Define una única alerta como síntoma que nota el usuario: que salte cuando el ritmo de gasto del presupuesto lo agotaría antes de que cierre la ventana. Deja explícitamente fuera la búsqueda de tareas por parecido, porque depende de un proveedor externo y necesita su propio SLO.
```

**Qué salió:** Funcionó a la primera.
