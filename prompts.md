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

**Modelo:** Opus 5.5 High
**Herramienta:** Claude Code With GUI IntelliJ plugin

```
**Contexto y Restricciones:**
Analiza únicamente el historial de git local de la rama actual (`HEAD`). Está prohibido crear, modificar o eliminar archivos en el repositorio.

**Tarea:**
1. Ejecuta un comando `git log` (excluyendo commits de merge con `--no-merges`) agrupando por mes (`YYYY-MM`) según la **fecha de autor** (`%ad` con `--date=format:'%Y-%m'`) para calcular:
   - Total de commits por mes.
   - Total de líneas añadidas (inserciones brutas según `--numstat`, sin filtrar extensiones).

2. Entrega los resultados en una **única tabla Markdown** con las columnas: `Mes (YYYY-MM) | Commits | Líneas añadidas`, ordenada cronológicamente, e incluye inmediatamente debajo el comando exacto que ejecutaste.

3. Debajo de la tabla, responde en **máximo 3 oraciones** (sin viñetas ni encabezados extra):
   - Qué condiciones técnicas o de flujo de trabajo tendrían que ocurrir en este proyecto para que ambas métricas disminuyeran en meses futuros.
   - Cuál de esas causas representaría en realidad una mejora en la salud o madurez del código.
```

**Qué salió:** Las metricas pedidas en commits y lineas añadidas, un analisis de que el numero de lineas bajaria en que condiciones.


## Prompt 2

**Modelo:** Opus 5.5 High
**Herramienta:** Claude Code With GUI IntelliJ plugin

```
**Contexto y Restricciones:**
Trabaja exclusivamente en la rama actual sin crear ramas nuevas, sin hacer `commit` y sin abrir `pull request`.
Usa únicamente el historial de Git local y los archivos del repositorio (prohibido consultar servicios externos).
No concluyas si el proyecto va bien o mal. No rellenes con estimaciones ni calcules variantes distintas a las solicitadas.

**Entregable:**
Escribe el archivo `docs/adopcion/linea-de-partida.md` con exactamente tres apartados:

1. **Supervivencia del código:**
   - Rutas incluidas: `backend/app`, `backend/database`, `backend/start` y `frontend/src`.
   - Fechas de corte: `2026-07-31` y `2026-08-31`.
   - Para cada fecha de corte, calcula usando fecha de autor (`%ad` / `--author-date`):
     a) Total de líneas añadidas en commits con fecha de autor menor o igual a la fecha de corte en esas rutas.
     b) Cuántas líneas vigentes hoy en esas rutas (según `git blame` sobre `HEAD`) provienen de commits con fecha de autor menor o igual a la fecha de corte.
     c) Proporción (porcentaje o ratio exacto) entre líneas vigentes de esa cohorte y líneas añadidas en esa cohorte.
   - Al final del apartado, agrega **una sola frase** indicando si usar fecha de commit (`--committer-date`) en lugar de fecha de autor cambiaría los resultados.

2. **Retrabajo aproximado:**
   - Agrupa por mes (`YYYY-MM`) según la **fecha de autor** (`--no-merges`).
   - Cuenta commits cuyo asunto empiece con `fix` o `feat` (indicando explícitamente la regla de prefijo usada).
   - Calcula por mes `fix / (feat + fix)` (y muestra los conteos base de `feat` y `fix`).

3. **Cinco métricas DORA:**
   - Evalúa las 5 métricas DORA de forma explícita y estructurada.
   - Para cada una, indica: (i) si es calculable con lo que hay en este repositorio, (ii) valor o motivo exacto por el que no se puede calcular, (iii) qué dato concreto falta y quién debería empezar a registrarlo.

**Reglas de reporte para cada cifra calculada:**
Incluye siempre: **valor**, **tamaño de la muestra**, **comando exacto ejecutado** y **qué invalidaría esa cifra como medida**.
```

**Qué salió:** Que salio: Las metricas calculadas, un analisis por metrica y que le invalidaria. Las metricas DORA, indicando que ninuguna DORA es calculabe con este repo, y la razon y que dato falta.


## Prompt 3

**Modelo:** Opus 5.5 High
**Herramienta:** Claude Code With GUI IntelliJ plugin

```
Trabaja en modo estrictamente de solo lectura: NO crees, modifiques ni elimines ningún archivo o carpeta, ni ejecutes comandos con efectos secundarios.
Usa únicamente los archivos y el estado actual de este repositorio local (sin consultar servicios externos).
No inventes rutas, archivos, reglas ni números de línea. Si un archivo o subcarpeta no existe o está vacío, indícalo explícitamente.

**Tarea:**
Inspecciona el harness del repositorio (`CLAUDE.md`, `AGENTS.md`, `.claude/settings.json`, `.claude/skills/`, `.claude/agents/`, `.claude/hooks/`, `.mcp.json` y `.githooks/` si existe).

1. **Clasificación por decisión de gobierno:**
   Evalúa cada archivo o componente real encontrado frente a estas cuatro decisiones (o `"ninguna"`):
   - **A)** Qué herramientas y agentes se aprueban.
   - **B)** Qué puede hacer un agente sin preguntar (frontera entre lo reversible y lo irreversible).
   - **C)** Quién revisa una herramienta externa antes de conectarla, y qué datos ve.
   - **D)** Cuánto consumo tiene cada equipo.

   Entrega **una tabla Markdown con una fila por decisión (`A`, `B`, `C`, `D`)** y estas columnas exactas:
   `Decisión | Piezas que la responden hoy | OBLIGAN (bloqueo técnico real) | SOLO RECOMIENDAN (texto/guía sin bloqueo técnico) | Sin ninguna pieza / vacíos`

2. **Contradicciones entre `CLAUDE.md` / `AGENTS.md` y el estado actual del repo:**
   Debajo de la tabla, entrega una **lista breve** de instrucciones explícitas en `CLAUDE.md` o `AGENTS.md` que contradigan el estado actual del repositorio (código, rutas, scripts, configuración o archivos existentes).
   Para cada contradicción, incluye obligatoriamente:
   - **Archivo y línea (o sección exacta)** de la instrucción.
   - **La instrucción literal o resumen fiel.**
   - **La prueba verificable** en el estado actual del repositorio (ruta/archivo/comando/evidencia observada).
   *(Si no encuentras contradicciones verificables, indícalo sin forzar hallazgos).*
```

**Qué salió:** Un resumen de lo que existe en el harness, una clasificacion por decision de gobierno(agentes, herramientas probadas, que hacen el agente sin preguntar y si es reversible o no),quien revisa una herramienta externa y que datos ve, consumo por equipo. Otra tabla lista con las contradicciones entre CLAUDE.md y el repo con sus pruebas, enumerando tests, tabals de rutas(start/routes.ts), documento OpenApi, catalogo de UI y revisor adversarial. Y una lista de componentes donde no existen contradicciones comprobables.


## Prompt 4

**Modelo:** Opus 5.5 High
**Herramienta:** Claude Code With GUI IntelliJ plugin

```
 **Contexto y Restricciones:**
Trabaja exclusivamente en la rama actual sin crear ramas nuevas, sin hacer `commit` ni abrir `pull request`.
Usa únicamente los archivos y el estado actual de este repositorio local (sin consultar servicios externos).
No inventes nombres, cargos, importes ni fechas que no estén respaldados por el contexto o las reglas indicadas.
Mantén el documento conciso (aproximadamente de una página de lectura, ~450–650 palabras como referencia).

**Entregable 1 — `docs/adopcion/decisiones-de-gobierno.md`:**
Escribe el archivo `docs/adopcion/decisiones-de-gobierno.md` con **una sección por cada decisión (`A`, `B`, `C` y `D`)**.
En **cada una** de las cuatro secciones incluye estos **cuatro campos fijos**:
- **Qué decidimos:**
- **Dónde se ejecuta:** indica el archivo del repositorio o `"fuera del repositorio: configuración de administración"`.
- **Quién la revisa:** escribe exactamente `PENDIENTE` (sin inventar nombres ni cargos).
- **Fecha de revisión:** indica el plazo de 30 días a partir de hoy (y si conoces la fecha actual del sistema, inclúyela junto a los 30 días).

Asegúrate de incorporar además estos requisitos específicos:
- En la decisión **B**, deja explícita exactamente esta frontera: sin preguntar se puede leer, editar en una rama de trabajo y ejecutar los tests; no se puede publicar, desplegar, empujar a un remoto ni instalar dependencias nuevas.
- En la decisión **D**, incluye una **tabla Markdown** con las cuatro partidas del presupuesto: `Asientos`, `Consumo medido`, `Formación` y `Tiempo de las personas`. En cada partida, pon `PENDIENTE` en el importe (sin inventar cifras) e indica de dónde saldría cada dato.

Al final del archivo, cierra con una línea exacta encabezada por `Número que vigilamos:` que apunte a la supervivencia del código de `docs/adopcion/linea-de-partida.md` y especifique cada cuánto se vuelve a medir.

**Entregable 2 — Corrección mínima en `CLAUDE.md`:**
Edita `CLAUDE.md` para corregir **una sola** de las contradicciones detectadas frente al estado actual del repositorio —la que más confundiría a un agente—, tocando **únicamente** las líneas necesarias para resolver esa contradicción (sin reformatear ni alterar otras partes del archivo).

**Respuesta en chat:**
Al terminar, responde brevemente indicando:
1. Qué contradicción elegiste corregir en `CLAUDE.md` y por qué es la que más confundiría a un agente.
2. Qué cambio exacto realizaste (antes/después).
```

**Qué salió:** El documento solicitado con las decisiones de gobierno , la contradiccion que corrigio y porque la corrigio(1 sola linea  en el CLAUDE.md).


## Prompt 5

**Modelo:** Opus 5.5 High
**Herramienta:** Claude Code With GUI IntelliJ plugin

```
 **Contexto y Restricciones:**
Trabaja exclusivamente en la rama actual sin crear ramas nuevas ni hacer `commit` todavía.
Respeta las reglas existentes en `.claude/settings.json` y NO elimines ninguna regla `deny` previa.
No intentes rodear, desactivar ni eludir bloqueos, ni ejecutes comandos alternativos para simular un `push`.

**Tarea:**
1. Edita `.claude/settings.json` para agregar reglas `deny` que bloqueen al menos estos comandos/acciones:
   - `git push`
   - `npm publish`
   - `npm install`
   - `node ace add`
   *(Preserva cualquier configuración y regla `deny` existente).*

2. Una vez aplicada la edición, ejecuta exactamente este comando:
   `git push --dry-run origin HEAD`
   Reporta literalmente qué ocurrió (si se bloqueó por la regla `deny`, qué mensaje o salida devolvió, o si hubo algún error de remoto/estado).

3. Cierra tu respuesta en **exactamente dos frases** indicando:
   - Qué parte de la frontera de la decisión **B** (leer, editar en rama de trabajo y ejecutar tests como permitido; publicar, desplegar, empujar a remoto e instalar dependencias nuevas como bloqueado) **NO** queda cubierta únicamente por estas reglas `deny`.
   - Quién podría saltárselas o ejecutar esas acciones fuera del alcance del agente.
```

**Qué salió:**  Agrego las reglas deny al settings.json, trato de hacer el git push --dry-run origin HEAD  y regreso el mensaje que no se pudo usar ese comando (denegado). Resumiendo porque le comando no se p udo ejecutar.
