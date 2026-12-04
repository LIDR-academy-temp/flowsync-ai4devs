#!/usr/bin/env bash
# PostToolUse (Write|Edit|MultiEdit): AVISA, no bloquea, cuando lo que se acaba
# de escribir en frontend/src/ trae un color a pelo en vez de un token del tema:
#   - un hexadecimal (#1D4ED8, #fff, #00000080)
#   - una clase de paleta cruda de Tailwind (bg-blue-600, hover:text-gray-500,
#     border-red-200/50), incluidas white y black (text-white)
#   - una función de color (rgb(), rgba(), hsl(), oklch(), lab()...), también
#     dentro de un valor arbitrario (bg-[oklch(...)])
# frontend/src/index.css queda fuera: es la capa donde los tokens se definen y
# donde el valor literal SÍ se escribe.
#
# Solo mira el texto que entra en esa escritura (content de Write, new_string de
# Edit y de cada edit de MultiEdit), no el fichero entero: avisa de lo que se
# acaba de añadir, no de lo que ya estaba.
#
# ESTO ES UN AVISO, NO UN CANDADO. Lo que NO ve:
#   - Lo que se escribe por Bash (sed, heredoc, cp), que no pasa por Write/Edit.
#   - Un color armado en tiempo de ejecución (`bg-${color}-600`, una variable con
#     el hexadecimal partido) o que llega de fuera (la API, un JSON).
#   - Nombres de color de CSS (`red`, `rebeccapurple`) y `currentColor`.
# Y puede dar falsos positivos con un `#abc` que no sea un color.
#
# Usa node y no jq para leer el JSON: node ya es requisito del proyecto.
set -uo pipefail

# El JS vive en colores-con-nombre.mjs, al lado.
exec node "$(dirname "$0")/colores-con-nombre.mjs"
