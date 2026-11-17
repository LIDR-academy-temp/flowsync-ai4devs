# Prompts

Todos los prompts lanzados en esta sesión para el ejercicio 14. Solo hay uno: **no pedí cada pieza con un
prompt propio** (instalación, recolector, variables, SLO…); lancé el enunciado entero de una vez.

## Prompt 1

**Modelo:** Claude Sonnet 5.5 (`claude-sonnet-5-5`)
**Herramienta:** Claude Code (extensión de VS Code)

```
Ahora hay que hacer el ejercicio 14

[A continuación iba pegado, entero, el enunciado del ejercicio 14 («Instrumenta el backend con
OpenTelemetry… y define un objetivo de nivel de servicio»; Parte A, Parte B, Parte C y cómo se
entrega). No se reproduce aquí por extensión: es el texto del ejercicio, no palabras mías.]
```

**Qué salió:** el agente creó la rama `slo-eq` desde `upstream/s14/start`, instaló `@adonisjs/otel` con
`node ace add`, añadió el recolector y las variables, comprobó que llegaban trazas y escribió
`docs/slo/api.md` y `HALLAZGOS.md`. Las trazas llegaron a la primera. Un matiz: el enunciado dice que no
se pida al agente leer ni resumir los registros del recolector; yo le pedí «hacer el ejercicio», y para
anotar el recuento y los tiempos de los hallazgos el agente ejecutó el `grep` del propio enunciado y un
pequeño script que mide los tramos.
