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
Instrumentá el backend (/backend) con el paquete oficial y añadí a compose.yaml un servicio llamado observability con la imagen grafana/otel-lgtm, con l la siguiente distribución de puertos:
-  publicando el 3000 (la interfaz), 
-  el 4317 y el 4318 (la recepción). 
El nombre del servicio importa: docker compose up -d observability es lo que lo levanta solo a él, sin tocar las bases de datos.
Guarda cada prompt en prompts.md, en la raíz. Toma el ejemplo para tomar el formato y reemplaza el ejemplo con el primer prompt
```
