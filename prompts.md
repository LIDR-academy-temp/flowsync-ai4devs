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
Vamos a realizar los test del requerimiento "Cuando una tarea está vencida", descripto en openspec/specs/tasks/spec.md. Solo este requerimiento. Solo los escenarios de ese requerimiento. No tener en cuenta el código desarrollado, solo la spec.
Escribe un archivo de tests funcionales que los ejerza entrando por HTTP, igual que entra la aplicación que consume este backend. Uno por Scenario.
No tocar ningún archivo fuera de backend/tests/
Los tests comprueban lo que sale en la respuesta, no lo que devuelve un método interno. El campo se llama isOverdue y viaja en el cuerpo.
El día de referencia se pasa por parámetro. No usar fechas calculadas o del sistema.
Sigue la forma de aislamiento que ya usan los tests de backend/tests/functional/, sin inventar otra.
No des por hecho ningún identificador: usa el que te devuelva la creación.
No comitees ningún archivo ni lo agregues al stage. Lo haré yo al finalizar
Guarda cada uno de los prompts en el archivo prompts.md en la raiz
```

## Prompt 2

**Modelo:** Opus 5.5
**Herramienta:** Claude Code

```
Realizar los test unitarios del método isOverdueOn, en backend/app/models/task.ts. 
Crea backend/tests/unit/ y escribe ahí sus bordes, sin servidor y sin base de datos:
Tener en cuenta los siguientes casos:
[] Fecha anterior al día de referencia, y la tarea sin hacer.
[] Fecha exactamente igual al día de referencia.
[] Fecha posterior.
[] Sin fecha.
[] Tarea ya hecha, con la fecha pasada.

Y añade un caso más que no sale de la spec: que la regla se comporte igual reciba la fecha COMO TEXTO O COMO OBJETO DE FECHA.

Actualizá cada prompt en prompts.md de la raiz del proyecto.

No commitees nada. Nos encargaremos luego
No modificar nada más que lo indicado. Solo escribir en backend/tests/unit/ los tests
```
