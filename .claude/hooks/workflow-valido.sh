#!/usr/bin/env bash
# PostToolUse (Write|Edit): AVISA (exit 2) cuando, tras escribir un archivo de
# .github/workflows/, `make ci-lint` (actionlint 1.7.12 en Docker, ver Makefile)
# no sale limpio. El aviso lleva el archivo tocado y el diagnóstico de
# actionlint, por stderr, para que quien escribió lo vea y lo corrija.
#
# AVISA, NO BLOQUEA. En PostToolUse la herramienta ya ha escrito el archivo, así
# que el exit 2 no deshace nada: solo le pone el diagnóstico delante. Es el mismo
# comando que corre el trabajo `lint-workflows` de ci.yml, así que lo que avisa
# aquí es lo que fallaría en CI.
#
# Valida TODOS los workflows, no solo el tocado (es lo que hace `make ci-lint`),
# así que también avisa de un error que ya estaba en otro archivo.
#
# ESTO ES UNA RED, NO UN CANDADO. Lo que NO ve:
#   - Lo que se cambie fuera de Claude (el editor, `sed`, `git checkout`).
#   - Archivos fuera de .github/workflows/ (una acción local en .github/actions/,
#     el Makefile...).
#   - Si Docker no está levantado no puede validar: lo dice y sale con 2 igual,
#     para que no pase por un «todo bien».
#   - Lo que actionlint no comprueba: que un trabajo haga lo que dice su
#     comentario, que un secreto exista o que una acción haga lo que promete.
set -uo pipefail

entrada=$(cat)

archivo=$(printf '%s' "$entrada" | jq -r '.tool_response.filePath // .tool_input.file_path // empty')
[ -n "$archivo" ] || exit 0

proyecto="${CLAUDE_PROJECT_DIR:-$(pwd)}"

# Solo .github/workflows/.
case "$archivo" in
  "$proyecto"/.github/workflows/*) ;;
  *) exit 0 ;;
esac

relativo=${archivo#"$proyecto"/}

if ! docker info >/dev/null 2>&1; then
  {
    echo "AVISO de workflow-valido.sh en $relativo:"
    echo "  No se ha podido validar: Docker no responde, y \`make ci-lint\` corre actionlint en un contenedor."
    echo "Qué hacer: arranca Docker y ejecuta \`make ci-lint\` antes de dar el workflow por bueno."
  } >&2
  exit 2
fi

# -color lo pone la receta; aquí se quitan las secuencias ANSI para que el
# diagnóstico se lea como texto.
salida=$(make -C "$proyecto" --no-print-directory ci-lint 2>&1)
codigo=$?
[ "$codigo" -eq 0 ] && exit 0

diagnostico=$(printf '%s\n' "$salida" | sed -E 's/\x1B\[[0-9;]*[A-Za-z]//g' | head -n 80)

{
  echo "AVISO de workflow-valido.sh en $relativo:"
  echo "  \`make ci-lint\` (actionlint) ha fallado con código $codigo. Diagnóstico:"
  printf '%s\n' "$diagnostico" | sed 's/^/    /'
  echo "Por qué: un workflow que actionlint rechaza falla también en el trabajo \`lint-workflows\` de ci.yml, y muchos de esos errores (una expresión mal escrita, un \`if:\` que nunca se cumple) no se ven hasta que el pipeline corre."
  echo "Qué hacer: corrige lo que señala y vuelve a escribir el archivo. Si crees que es un falso positivo, dilo en tu respuesta; esto avisa, no bloquea."
} >&2
exit 2
