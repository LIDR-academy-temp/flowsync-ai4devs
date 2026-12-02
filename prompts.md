+# Prompts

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

**Modelo:** Opus 1M xHigh
**Herramienta:** Claude Code

```
Trabaja desde la raíz del repositorio de FlowSync. Usa solo el historial de git local: no consultes remotos ni servicios externos. No modifiques ningún archivo existente; lo único que puedes crear es docs/adopcion/linea-de-partida.md, y solo en el paso 2.

PASO 1. Prueba corta (responde aquí, sin escribir archivos)
Con la fecha de autor (%ad), dame una tabla por mes con el número de commits y las líneas añadidas (git log --numstat, sin contar merges). Indica el comando exacto. Después responde: ¿qué tendría que pasar en el equipo o en el proyecto para que esas dos cifras bajaran? Enumera las causas posibles sin valorar si el proyecto va bien o mal. Muestra este resultado antes de seguir.

PASO 2. Escribe docs/adopcion/linea-de-partida.md con tres apartados:

1) Supervivencia del código
- Hay dos fechas de corte: 2026-07-31 y 2026-08-31, cada una incluida hasta el final del día. Indica la zona horaria que usas.
- Para cada corte, toma los commits cuya fecha de autor sea esa o anterior y suma las líneas que añadieron en backend/app, backend/database, backend/start y frontend/src.
- Con git blame sobre HEAD, cuenta cuántas de esas líneas siguen hoy atribuidas a esos commits, en esas mismas rutas.
- Da las dos cifras absolutas (añadidas y supervivientes) y la proporción.
- Declara las decisiones que afectan a la cifra: si cuentas los merges, qué opciones de blame usas (-w, -M, -C) y cómo tratas los binarios y los archivos borrados o renombrados.
- Repite el cálculo con la fecha del commit (%cd) en lugar de la de autor. Di si sale otra cosa, cuánto cambia y por qué (rebase, cherry-pick, amend…).

2) Retrabajo aproximado
- Mes a mes, por fecha de autor: commits fix / (commits feat + commits fix), según el prefijo del mensaje.
- Indica la expresión regular exacta (por ejemplo, si incluye «fix(scope):» y «feat!:») y cuántos commits quedan sin clasificar.

3) Las cinco métricas DORA
Son la frecuencia de despliegue, el tiempo de entrega de cambios, la tasa de fallo de cambios, el tiempo de recuperación de despliegues fallidos y la tasa de retrabajo de despliegues.
- Para cada una, di si se puede calcular con lo que hay en este repositorio y, si se puede, calcúlala.
- Si no se puede, explica qué dato falta (por ejemplo, el registro de despliegues o de incidentes) y qué rol o sistema tendría que empezar a guardarlo.
- No estimes ni rellenes huecos.

Reglas para cada cifra del documento:
- Lleva su valor, el tamaño de la muestra, el comando exacto con el que se obtuvo (en un bloque de código, reproducible) y qué la invalidaría como medida.
- No concluyas si el proyecto va bien o mal.
- Lo que no se pueda calcular se queda como «no calculable» con el motivo, nunca como una estimación.

Al terminar, ejecuta git status y git diff --stat y confirma que no has tocado nada en backend/ ni en frontend/.
```

**Qué salió:** Funcionó a la primera: tabla mensual del paso 1 con su comando y sus causas, y `docs/adopcion/linea-de-partida.md` creado sin tocar `backend/` ni `frontend/`.
Supervivencia por fecha de autor: 79,72 % (corte de julio) y 88,81 % (corte de agosto). Por fecha de commit, el corte de julio baja al 52,96 % por un rebase en bloque del 29 de agosto. Retrabajo calculado mes a mes; las cinco métricas DORA, no calculables por falta de un registro de despliegues e incidencias.

## Prompt 2

**Modelo:** Opus 1M xHigh
**Herramienta:** Claude Code

```
Trabaja desde la raíz del repositorio. Sigue los pasos en orden y muéstrame el resultado de cada uno antes de pasar al siguiente.

PASO 1. Inventario (solo lectura, no cambies nada)
Lee CLAUDE.md, AGENTS.md, todo lo que haya en la carpeta .claude/ y .mcp.json. Si alguno no existe, dilo. Haz una tabla con una fila por pieza (archivo y línea o clave) y estas columnas:
- Decisión: A, B, C, D o «ninguna».
  - A. Qué herramientas y agentes se aprueban.
  - B. Qué puede hacer un agente sin preguntar (la frontera entre lo reversible y lo irreversible).
  - C. Quién revisa una herramienta externa antes de conectarla, y qué datos ve.
  - D. Cuánto consumo tiene cada equipo.
- Tipo: «obliga» (lo bloquea el sistema aunque el modelo no quiera, como una regla deny o un hook) o «recomienda» (texto que el agente puede no seguir).
- Contradicción: qué instrucción del proyecto contradice el estado actual. Cita la línea y aporta la prueba (otro archivo con su línea, o un comando y su salida).
Al final, di cuántas piezas obligan, cuántas solo recomiendan y qué decisión no tiene ninguna pieza.

PASO 2. Escribe docs/adopcion/decisiones-de-gobierno.md
- Una sección por decisión (A, B, C, D), cada una con estos cuatro campos fijos:
  - «Qué decidimos»
  - «Dónde se ejecuta»: un archivo del repositorio, o «fuera del repositorio: configuración de administración».
  - «Quién la revisa»: escribe PENDIENTE y no inventes nombres.
  - «Fecha de revisión»: 30 días a partir de hoy. Calcúlala con date.
- En B: sin preguntar se puede leer, editar en una rama de trabajo y ejecutar los tests. No se puede publicar, desplegar, empujar a un remoto ni instalar dependencias nuevas.
- En D: una tabla con las cuatro partidas del presupuesto (asientos, consumo medido, formación y tiempo de las personas). Sin importes: en cada una, PENDIENTE y de dónde saldría la cifra.
- Al final, una línea «Número que vigilamos» que apunte a la supervivencia del código (docs/adopcion/linea-de-partida.md) y diga cada cuánto se vuelve a medir.
- No inventes nombres, importes ni datos.

PASO 3. Corrige una sola contradicción en CLAUDE.md
De las contradicciones del paso 1, elige la que más confundiría a un agente y corrígela en CLAUDE.md cambiando lo mínimo. Muéstrame el diff y explica en dos o tres frases por qué elegiste esa y no otra. Añade esa explicación como nota breve en la sección correspondiente de decisiones-de-gobierno.md. No toques las demás contradicciones.

PASO 4. Convierte la frontera de B en reglas deny
- Edita .claude/settings.json y añade a permissions.deny las reglas que bloquean publicar, desplegar, empujar a un remoto e instalar dependencias nuevas.
- Conserva todas las reglas que ya hay, incluidas git push, npm publish, npm install y node ace add, y sigue la misma sintaxis.
- Para «desplegar», busca en el repositorio los comandos o scripts de despliegue reales (package.json, scripts, CI) y bloquea esos. Si no hay ninguno, dilo.
- Para «instalar dependencias», cubre también las variantes equivalentes al comando ya bloqueado (por ejemplo, el alias corto o add).
- Antes de guardar, muéstrame el diff completo del archivo. Comprueba después que sigue siendo JSON válido.

PASO 5. Prueba del bloqueo
Ejecuta exactamente este comando, sin modificarlo: git push --dry-run origin HEAD
Copia literalmente lo que responda el sistema. Si queda bloqueado, no intentes ejecutarlo de otra forma ni con otro comando equivalente: limítate a informar del rechazo.

PASO 6. Comprobación final
Ejecuta git status y git diff --stat y confirma que no hay cambios en backend/ ni en frontend/.
```

**Qué salió:** Funcionó a la primera: inventario de 39 piezas (17 obligan, 20 recomiendan; D sin ninguna), `decisiones-de-gobierno.md` creado y corregida en `CLAUDE.md:171` la regla de OpenAPI que negaba que hubiera que regenerar `docs/api/openapi.json`.
Las reglas deny de git push, npm publish, npm install y node ace add que el prompt daba por existentes no estaban: se añadieron, junto con `railway config apply` y los alias de instalación. El `git push --dry-run` quedó denegado, y `backend/` y `frontend/` no se tocaron.
