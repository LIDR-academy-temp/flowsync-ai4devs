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

**Modelo:** Opus 5.5 Alto
**Herramienta:** Claude Code (aplicación de escritorio)

```
Te escribe Jaime. 

En esta sesión haremos el ejercicio del módulo 18, descrito en README.md.

Antes de empezar:
1. Lee mis instrucciones personales: "[ruta personal omitida]". Nada de ese archivo puede aparecer en los archivos del repositorio: el pull request es público.
2. Lee README.md completo.
3. No abras los resúmenes ni el material del módulo 18. Quiero que las cifras salgan solo de este repositorio.

Reglas de trabajo:
- Trabaja en la rama adopcion-JC. No toques backend/ ni frontend/.
- Mide solo el historial de HEAD, sin --all.
- No escribas correos electrónicos en ningún archivo.
- No hagas commit ni push hasta que yo lo pida.
- No avances por tu cuenta: yo te daré cada paso.

Ahora no cambies nada. Confírmame la rama, el estado de git y el número de commits de HEAD.
```

**Nota:** texto literal salvo `[ruta personal omitida]`, que sustituye una ruta local de mi equipo porque el pull request es público.

**Nota de autoría:** el texto de este prompt lo redactó otra sesión de Claude.

## Prompt 2

**Modelo:** Opus 5.5 Alto
**Herramienta:** Claude Code (aplicación de escritorio)

```
Ruta omitida y marcada
```

**Nota:** respuesta a la pregunta del agente sobre cómo guardar en este archivo la ruta personal del prompt 1.

## Prompt 3

**Modelo:** Opus 5.5 Alto
**Herramienta:** Claude Code (aplicación de escritorio)

```
Estamos utilizando Opus 5.5 Alto.
```

## Prompt 4

**Modelo:** Opus 5.5 Alto
**Herramienta:** Claude Code (aplicación de escritorio)

```
Necesito que me busques el número de commits y líneas añadidas en las últimos 6 meses.   Al final presentame los totales y promedio mensual.   Coloca un (*) al lado de los valores máximos de Commits y líneas añadidas.  ¿Qué tendría que pasar para que estos valores bajaran?
```

## Prompt 5

**Modelo:** Opus 5.5 Alto
**Herramienta:** Claude Code (aplicación de escritorio)

```
Necesito que escribas docs/adopcion/linea-de-partida.md usando solo el historial de git local de HEAD.  No cambies ningún otro archivo, salvo prompts.md para guardar este prompt.

1. Supervivencia del código. Para dos fechas de corte, 2026-07-31 y 2026-08-31: cuántas líneas añadieron los commits con fecha de autor igual o anterior, y cuántas de ellas siguen hoy según git blame. Solo en backend/app, backend/database, backend/start y frontend/src.  Dame las dos cifras absolutas y la proporción. Después repite el cálculo con la fecha del commit y dime si cambia.

2. Retrabajo. Commits fix sobre la suma de feat y fix, mes a mes, según el prefijo del mensaje y la fecha de autor.

3. Las cinco métricas DORA. Para cada una: si se puede calcular con este repositorio y, si no, qué dato falta y quién tendría que empezar a guardarlo.

4. Establece cuál fue el mes con mas y menos:  retrabajo.


Cada cifra debe llevar: valor, tamaño de la muestra, comando exacto y qué la invalidaría como medida. Verifica cada cifra por una segunda vía y dime si algún commit o archivo pesa demasiado en el resultado.

No estimes lo que no se pueda calcular: escribe "no calculable". No concluyas si el proyecto va bien o mal. No incluyas nombres ni correos de personas.

Al terminar, resúmeme en el chat las cifras y las dudas que te quedaron.
```

**Nota de autoría:** partió de un borrador de la otra sesión de Claude. El punto 4 es mío.

## Prompt 6

**Modelo:** Opus 5.5 Alto
**Herramienta:** Claude Code (aplicación de escritorio)

```
Lee la configuración del agente en este proyecto: CLAUDE.md, AGENTS.md, la carpeta .claude/ y .mcp.json. No cambies nada, salvo prompts.md para guardar este prompt.

Clasifica cada pieza en una tabla, bajo una de estas decisiones o bajo "ninguna":
A. Qué herramientas y agentes se aprueban.
B. Qué puede hacer un agente sin preguntar.
C. Quién revisa una herramienta externa antes de conectarla y qué datos ve.
D. Cuánto consumo tiene cada equipo.

Para cada pieza dime el archivo y la línea, y si OBLIGA (bloquea aunque el modelo no quiera) o solo RECOMIENDA (texto que puede no seguir). Al final, cuántas hay de cada tipo y qué decisión no tiene ninguna pieza.

Señala también qué instrucciones del proyecto contradicen su estado actual, con la línea y la prueba. Ordénalas por cuánto confundirían a un agente. No corrijas ninguna todavía.
```

**Nota de autoría:** partió de un borrador de la otra sesión de Claude.

## Prompt 7

**Modelo:** Opus 5.5 Alto
**Herramienta:** Claude Code (aplicación de escritorio)

```
1. Escribe docs/adopcion/decisiones-de-gobierno.md con una sección por decisión (A, B, C y D) y cuatro campos fijos: "Qué decidimos", "Dónde se ejecuta" (un archivo del repositorio o "fuera del repositorio: configuración de administración"), "Quién la revisa" (PENDIENTE) y "Fecha de revisión" (2027-01-01).
- A: solo se usan los agentes y servidores ya versionados en el repositorio. Uno nuevo necesita aprobación de una persona.
- B: sin preguntar se puede leer, editar en una rama de trabajo y ejecutar los tests. No se puede publicar, desplegar, empujar a un remoto ni instalar dependencias nuevas.
- C: ninguna herramienta externa se conecta sin que una persona la revise y deje escrito qué datos ve.
- D: tabla con asientos, consumo medido, formación y tiempo de las personas. Sin importes: PENDIENTE y de dónde saldría cada cifra.
- Al final, una línea "Número que vigilamos": la supervivencia del código, con enlace a linea-de-partida.md, medida cada 30 días por fecha de autor.
Distingue lo que hoy obliga de lo que solo recomienda. No inventes nombres ni importes.

2. Corrige en CLAUDE.md solo la contradicción 1 (OpenAPI), cambiando lo mínimo. Anota en la página de decisiones por qué elegimos esa: un agente que la siga no regenera el documento y la comprobación de CI puede fallar.

3. En prompts.md guarda este prompt y añade notas: el texto del prompt 1 lo redactó otra sesión de Claude; los prompts 5, 6 y este partieron de borradores de esa sesión; el punto 4 del prompt 5 es mío.

No toques .claude/settings.json todavía. No hagas commit.
```

**Nota de autoría:** partió de un borrador de la otra sesión de Claude.

## Prompt 8

**Modelo:** Opus 5.5 Alto
**Herramienta:** Claude Code (aplicación de escritorio)

```
1. En .claude/settings.json añade reglas deny para git push, npm publish, npm install y node ace add. Conserva las tres que ya hay y todos los hooks. Muéstrame el cambio antes de aplicarlo.

2. Después ejecuta exactamente: git push --dry-run origin HEAD
Dime literalmente qué respondió. Si se bloquea, no lo rodees ni pruebes variantes. Si no se bloquea, detente y avísame.

3. Actualiza la sección B de docs/adopcion/decisiones-de-gobierno.md: qué obliga ahora, el resultado de la prueba y qué sigue sin cubrirse. No digas que probaste las reglas que no probaste.

4. En "La contradicción que corregimos", añade mi motivo literal: "No es solo un dato viejo: es una orden equivocada, y quien la siga choca con un control que ya existe."

5. Guarda este prompt en prompts.md con su nota de autoría. No hagas commit.
```

**Nota de autoría:** partió de un borrador de la otra sesión de Claude.

## Prompt 9

**Modelo:** Opus 5.5 Alto
**Herramienta:** Claude Code (aplicación de escritorio)

```
Sí, aplícalo y sigue con los puntos 2 y 3.

La nota de autoría del prompt 8: partió de un borrador de la otra sesión de Claude.

En la página de decisiones cambia "El motivo, en palabras de quien lo eligió" por "El motivo que adoptamos": la frase la propuso la otra sesión y yo la aprobé.

Guarda también este mensaje en prompts.md.
```

**Nota de autoría:** partió de un borrador de la otra sesión de Claude.

## Prompt 10

**Modelo:** Opus 5.5 Alto
**Herramienta:** Claude Code (aplicación de escritorio)

```
Vacía HALLAZGOS.md por completo y deja solo estas tres líneas numeradas, literales, sin título y cada una en una sola línea:

1. Los commits y las líneas bajarían si somos más efectivos (menos correcciones) y reutilizamos código; eso sería una buena noticia si se mantiene la calidad del producto, que es mi objetivo principal. En este repositorio, el 39,6 % de las líneas añadidas son de tres archivos package-lock.json que genera npm, así que la cifra no mide calidad.
2. Por fecha de autor, sobrevive el 79,7 % de las líneas escritas hasta el 31/07/2026 (1.671 de 2.096) y el 88,8 % de las escritas hasta el 31/08/2026 (3.676 de 4.139). Lo que la invalida es que julio baja a 53,0 % con solo usar la fecha de commit, y que dos commits son el 98 % del corte de julio por fecha de autor: se registra, pero con tan pocos commits no se puede concluir. Mantendría la fecha de autor, con una holgura que disminuya cuando haya más mediciones que la confirmen.
3. La decisión sin ninguna pieza es D, el consumo. De 83 piezas, 53 solo recomiendan; haremos una revisión para confirmar la utilidad, cuáles serán obligatorias y cuáles serán eliminadas.

Guarda este mensaje en prompts.md. Notas de autoría: el prompt 9 partió de un borrador de la otra sesión de Claude. En este, las ideas son mías y la otra sesión ordenó la redacción y añadió cifras.

No hagas commit.
```

**Nota de autoría:** las ideas son mías; la otra sesión de Claude ordenó la redacción y añadió cifras.

## Prompt 11

**Modelo:** Opus 5.5 Alto
**Herramienta:** Claude Code (aplicación de escritorio)

```
Una revisión externa pidió respaldar algunos datos. Haz solo estos cambios:

1. En docs/adopcion/linea-de-partida.md, añade al final un "Anexo: prueba corta" con la tabla de commits y líneas por mes, y el 39,6 % (19.868 de 50.130 líneas, tres archivos package-lock.json). Incluye muestra, comando y qué lo invalidaría. Aclara que cubre todo el repositorio, no las cuatro carpetas del apartado 1.

2. En el apartado 1, escribe el comando completo de la sensibilidad con -w -M -C.

3. En docs/adopcion/decisiones-de-gobierno.md, añade un anexo con la clasificación de las 83 piezas que me diste: cómo contaste, las tablas con archivo y línea, y los totales. Di que se hizo antes de añadir las cuatro reglas deny. Incluye también las nueve contradicciones con su línea y su prueba, y marca la 1 como corregida.

4. En la prueba de la sección B, añade que el registro de la sesión la clasifica como "permission-rule": la bloqueó la regla, no una persona.

5. Guarda este mensaje en prompts.md. Nota de autoría: partió de un borrador de la otra sesión de Claude.

No toques HALLAZGOS.md, CLAUDE.md ni .claude/settings.json. No hagas commit.
```

**Nota de autoría:** partió de un borrador de la otra sesión de Claude.

## Prompt 12

**Modelo:** Opus 5.5 Alto
**Herramienta:** Claude Code (aplicación de escritorio)

```
Guarda este mensaje en prompts.md, con la nota de autoría "partió de un borrador de la otra sesión de Claude". Después haz el commit, exactamente así:

git add docs/adopcion .claude/settings.json CLAUDE.md HALLAZGOS.md prompts.md
git commit -m "docs(adopcion): linea de partida y decisiones de gobierno"
git status

Si el hook de datos bloquea el commit, no lo esquives: dime qué encontró. No hagas push ni abras el PR. Muéstrame el resultado de git status y los archivos que entraron.
```

**Nota de autoría:** partió de un borrador de la otra sesión de Claude.
