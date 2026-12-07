#!/usr/bin/env bash
# PostToolUse (Write|Edit|MultiEdit): AVISA, no bloquea, cuando se escribe un
# color a pelo en frontend/src/. El color tiene que pasar por los tokens de
# `frontend/src/index.css` (Tailwind v4: `bg-primary`, `text-muted-foreground`,
# `var(--...)`), que es la única capa donde el valor literal sí se escribe, y
# por eso ese fichero queda fuera.
#
# Qué cuenta como color a pelo:
#   - Hexadecimal: #rgb, #rgba, #rrggbb, #rrggbbaa (también dentro de un valor
#     arbitrario de Tailwind, `bg-[#1e293b]`).
#   - Funciones de color: rgb(), rgba(), hsl(), hsla(), hwb(), lab(), lch(),
#     oklab(), oklch(), color().
#   - La paleta fija de Tailwind (`bg-red-500`, `text-slate-700`, `border-white`
#     …): no es un literal en el código, pero se salta los tokens igual.
#
# Solo mira el texto NUEVO (el `content` de Write, el `new_string` de Edit, los
# `edits[].new_string` de MultiEdit): un color que ya estaba no vuelve a avisar
# cada vez que se toca el fichero.
#
# ESTO ES UN AVISO, NO UN CANDADO. Lo que NO ve:
#   - Los nombres de color de CSS (`red`, `tomato`, `transparent`…): darían
#     falsos positivos en cualquier texto.
#   - Un color armado en tiempo de ejecución (`'#' + hex`, plantillas, colores
#     que llegan de la API o de una constante en otro fichero fuera de src/).
#   - Lo que no entra por Write/Edit/MultiEdit (un `sed` desde Bash, por ejemplo).
#   - Un hexadecimal de 3 a 8 letras que sea una palabra (`#add`, `#face`) puede
#     avisar de más; por eso avisa y no bloquea.
set -uo pipefail

# Sin jq: no está instalado en todas las máquinas del curso, y node sí, porque
# el frontend lo necesita. Si tampoco hay node, el aviso no sale y la edición
# sigue: un aviso no puede romper el trabajo.
command -v node >/dev/null 2>&1 || exit 0

entrada=$(cat)

# campo <ruta|nuevo>: saca del JSON de entrada la ruta del fichero o el texto
# nuevo (content de Write, new_string de Edit, edits[].new_string de MultiEdit).
campo() {
  printf '%s' "$entrada" | node -e '
    let d = ""
    process.stdin.on("data", (c) => (d += c)).on("end", () => {
      let j = {}
      try { j = JSON.parse(d) } catch {}
      const i = j.tool_input ?? {}
      const out = process.argv[1] === "ruta"
        ? (j.tool_response?.filePath ?? i.file_path ?? "")
        : [i.content, i.new_string, ...(i.edits ?? []).map((e) => e.new_string)]
            .filter((t) => typeof t === "string").join("\n")
      process.stdout.write(out)
    })' "$1"
}

f=$(campo ruta)
[ -n "$f" ] || exit 0

root="${CLAUDE_PROJECT_DIR:-}"
[ -n "$root" ] || root=$(git rev-parse --show-toplevel 2>/dev/null) || exit 0

case "$f" in
  "$root"/frontend/src/index.css) exit 0 ;;
  "$root"/frontend/src/*) ;;
  *) exit 0 ;;
esac

case "$f" in
  *.ts | *.tsx | *.js | *.jsx | *.css) ;;
  *) exit 0 ;;
esac

nuevo=$(campo nuevo)
[ -n "$nuevo" ] || exit 0

hex='(^|[^[:alnum:]&_-])#([[:xdigit:]]{8}|[[:xdigit:]]{6}|[[:xdigit:]]{3,4})([^[:alnum:]_-]|$)'
funcion='(^|[^[:alnum:]_-])(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\('
paleta='(^|[^[:alnum:]_-])(bg|text|border(-[trblxyse])?|ring(-offset)?|outline|divide|fill|stroke|from|via|to|decoration|shadow|accent|caret|placeholder)-((slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(50|[1-9]00|950)|white|black)([^[:alnum:]_-]|$)'

# Se parte en piezas por espacios, comillas, llaves, comas y punto y coma antes
# de buscar: si no, el separador que cierra un hallazgo (`text-red-500 `) se
# come el que abre el siguiente (`border-white`) y este se pierde.
hallazgos=$(printf '%s\n' "$nuevo" | tr -s " \t\"'\`{};,=" '\n' \
  | grep -Eo "$hex|$funcion|$paleta" \
  | sed -E 's/^[^#[:alpha:]]+//; s/[^[:alnum:]#(-]+$//' | sort -u)
[ -n "$hallazgos" ] || exit 0

rel=${f#"$root"/}
detalle=""
while IFS= read -r valor; do
  [ -n "$valor" ] || continue
  lineas=$(grep -nF -- "$valor" "$f" 2>/dev/null | cut -d: -f1 | paste -sd, -)
  detalle+="  - ${valor}${lineas:+ (líneas $lineas)}"$'\n'
done <<< "$hallazgos"

aviso="AVISO de color-a-pelo.sh: ${rel} trae colores escritos a pelo:
${detalle}Los colores pasan por los tokens de frontend/src/index.css (bg-primary, text-muted-foreground, border-border, var(--...)). Si falta un token, se añade allí y se usa desde aquí. Es un aviso, no un bloqueo."

AVISO="$aviso" node -e '
  const aviso = process.env.AVISO
  process.stdout.write(JSON.stringify({
    systemMessage: aviso,
    hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: aviso },
  }))'
exit 0
