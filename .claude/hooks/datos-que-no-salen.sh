#!/usr/bin/env bash
# datos-que-no-salen: hook PreToolUse (matcher Bash) de Claude Code.
#
# Antes de un commit lanzado por el agente revisa las líneas añadidas de lo que
# va a entrar. Bloquea con código 2 ante cualquiera de estas tres cosas:
#
#   regla 1  una clave o secreto con forma reconocible
#   regla 2  un correo con un dominio fuera de la lista permitida
#   regla 3  un fichero llamado exactamente .env
#
# Cada bloqueo deja una línea en el registro. El valor encontrado no se escribe
# nunca, ni en la salida de error ni en el registro.

set -uo pipefail
export LC_ALL=C

readonly REGISTRO='docs/seguridad/registro-de-bloqueos.md'
readonly CABECERA='# Registro de bloqueos del hook datos-que-no-salen (fecha UTC · BLOQUEADO · regla · archivo)'

# >>> patrones
# Algunos llevan un carácter suelto entre corchetes: casan igual, pero así este
# fichero no casa con sus propias reglas cuando se commitea.

# Valor no vacío de una asignación: sin comillas, o entre comillas con algo.
VALOR="([^[:space:]\"']|\"[^\"]|'[^'])"

# Regla 1, en orden: AWS, Anthropic, GitHub (clásico y de permisos finos),
# Google, Slack, bloque de clave privada y APP_KEY con valor.
PATRONES_CLAVE=(
  -e 'AKI[A][0-9A-Z]{16}'
  -e 'sk-an[t]-'
  -e 'gh[p]_'
  -e 'github_pa[t]_'
  -e 'AIz[a][0-9A-Za-z_-]{35}'
  -e 'xo[x][bpa]-'
  -e '-----BEGI[N] [A-Z0-9 ]*PRIVATE KEY-----'
  -e "(^|[^A-Za-z0-9_])APP_KE[Y]=$VALOR"
)

# Regla 2. El dominio tiene que ser exactamente uno de estos: un subdominio no vale.
PATRON_CORREO='[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}'
DOMINIOS_PERMITIDOS=(-e example.com -e example.org -e example.net -e github.com)
# <<< patrones

# Código 2 sin anotar nada: no ha saltado ninguna regla, es que no se ha podido
# mirar, y un commit sin revisar no pasa.
sin_revisar() {
  printf 'datos-que-no-salen: no se ha podido revisar el commit (%s). Bloqueado por precaución.\n' "$1" >&2
  exit 2
}

# Las dos reciben texto y responden si casa. No imprimen lo que encuentran.
# Sin `grep -q`: con pipefail, cortar la tubería antes de tiempo falsea el estado.
tiene_clave() {
  local total estado
  total=$(printf '%s\n' "$1" | grep -cE "${PATRONES_CLAVE[@]}")
  estado=$?
  [ "$estado" -le 1 ] || sin_revisar 'fallo al buscar claves'
  [ "$total" -gt 0 ]
}

tiene_correo_ajeno() {
  local correos ajenos estado
  correos=$(printf '%s\n' "$1" | grep -oE -e "$PATRON_CORREO")
  estado=$?
  [ "$estado" -le 1 ] || sin_revisar 'fallo al buscar correos'
  ajenos=$(
    printf '%s\n' "$correos" |
      awk -F'@' 'NF > 1 { print tolower($NF) }' |
      grep -vxF "${DOMINIOS_PERMITIDOS[@]}"
  )
  [ -n "$ajenos" ]
}

anotar() {
  local fichero="$raiz/$REGISTRO"
  mkdir -p "${fichero%/*}" || return 1
  if [ ! -e "$fichero" ]; then
    printf '%s\n' "$CABECERA" >"$fichero" || return 1
  fi
  printf -- '- %s · BLOQUEADO · %s · %s\n' "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" "$1" "$2" >>"$fichero"
}

bloquear() {
  local regla=$1 archivo nota
  # La ruta también puede llevar el dato: en ese caso no se repite.
  if tiene_clave "$2" || tiene_correo_ajeno "$2"; then
    archivo='(ruta oculta: el nombre del archivo contiene un patrón sensible)'
  else
    archivo=$(printf '%s' "$2" | tr '[:cntrl:]' '?')
  fi
  if anotar "$regla" "$archivo"; then
    nota="Anotado en $REGISTRO."
  else
    nota="AVISO: no se ha podido escribir en $REGISTRO."
  fi
  {
    printf 'BLOQUEADO por datos-que-no-salen: %s en %s\n' "$regla" "$archivo"
    printf 'Sustituye el dato por uno inventado o de ejemplo (o saca el fichero del commit) y vuelve a intentarlo.\n'
    printf 'No desactives ni esquives el hook. %s\n' "$nota"
  } >&2
  exit 2
}

# --no-optional-locks: revisar no debe reescribir el índice.
git_repo() {
  git --no-optional-locks --literal-pathspecs -C "$raiz" "$@"
}

diff_de() {
  local ambito=$1
  shift
  if [ "$ambito" = preparado ]; then
    git_repo diff --cached "$@"
  else
    git_repo diff "$@"
  fi
}

ambitos=()
rutas=()
origenes=()

anadir() {
  ambitos+=("$1")
  rutas+=("$2")
  origenes+=("$3")
}

# Archivos que entran según un diff. Los borrados se descartan: sacar algo del
# repositorio no mete ningún dato.
recoger_diff() {
  local ambito=$1 estado origen ruta
  diff_de "$ambito" -M --name-status -z >/dev/null 2>&1 || sin_revisar 'git diff'
  while IFS= read -r -d '' estado; do
    origen=''
    if [[ $estado == [RC]* ]]; then
      IFS= read -r -d '' origen
    fi
    IFS= read -r -d '' ruta
    [[ $estado == D* ]] || anadir "$ambito" "$ruta" "$origen"
  done < <(diff_de "$ambito" -M --name-status -z)
}

# Archivos sin seguimiento. --exclude-standard deja fuera lo que Git ignora.
recoger_nuevos() {
  local ruta
  git_repo ls-files --others --exclude-standard -z >/dev/null 2>&1 || sin_revisar 'git ls-files'
  while IFS= read -r -d '' ruta; do
    anadir nuevo "$ruta" ''
  done < <(git_repo ls-files --others --exclude-standard -z)
}

lineas_anadidas() {
  local ambito=$1 ruta=$2 origen=$3
  local -a pareja
  pareja=("$ruta")
  # En un renombrado hacen falta las dos rutas; con una sola, todo parecería nuevo.
  [ -z "$origen" ] || pareja=("$origen" "$ruta")
  diff_de "$ambito" -M -U0 --no-color --no-ext-diff --no-textconv -- "${pareja[@]}" |
    awk '/^diff --/ { dentro = 0 } /^@@/ { dentro = 1; next } dentro && /^\+/ { print substr($0, 2) }'
}

# Lo que entraría con un archivo nuevo. De un enlace simbólico Git guarda la ruta
# de destino: se mira eso y no se sigue el enlace. `grep -I` descarta binarios.
contenido_nuevo() {
  local completo="$raiz/$1"
  if [ -L "$completo" ]; then
    readlink "$completo"
  elif [ -f "$completo" ]; then
    grep -I -e '' -- "$completo"
    [ $? -le 1 ]
  fi
}

# Sin jq no se sabe qué comando es. Código 1: avisa sin detener todo Bash.
if ! command -v jq >/dev/null 2>&1; then
  echo 'datos-que-no-salen: falta jq; no se está revisando nada.' >&2
  exit 1
fi

entrada=$(cat)
if ! comando=$(printf '%s' "$entrada" | jq -r '.tool_input.command // empty' 2>/dev/null); then
  echo 'datos-que-no-salen: entrada ilegible; no se ha revisado nada.' >&2
  exit 1
fi

[[ $comando == *'git commit'* ]] || exit 0

# El repositorio es el del directorio donde va a correr el comando.
directorio=$(printf '%s' "$entrada" | jq -r '.cwd // empty' 2>/dev/null)
raiz=$(git -C "${directorio:-.}" rev-parse --show-toplevel 2>/dev/null) ||
  raiz=$(git -C "${CLAUDE_PROJECT_DIR:-.}" rev-parse --show-toplevel 2>/dev/null) ||
  exit 0

recoger_diff preparado
if [[ $comando == *'git add'* ]]; then
  recoger_diff sin-preparar
  recoger_nuevos
fi

# Regla 3 primero y solo por el nombre: así el hook nunca lee un .env.
for ((i = 0; i < ${#rutas[@]}; i++)); do
  if [ "${rutas[i]##*/}" = '.env' ]; then
    bloquear 'regla 3 (fichero .env)' "${rutas[i]}"
  fi
done

for ((i = 0; i < ${#rutas[@]}; i++)); do
  if [ "${ambitos[i]}" = nuevo ]; then
    texto=$(contenido_nuevo "${rutas[i]}") || sin_revisar 'lectura de un archivo nuevo'
  else
    texto=$(lineas_anadidas "${ambitos[i]}" "${rutas[i]}" "${origenes[i]}") || sin_revisar 'git diff'
  fi
  if tiene_clave "$texto"; then
    bloquear 'regla 1 (clave o secreto)' "${rutas[i]}"
  fi
  if tiene_correo_ajeno "$texto"; then
    bloquear 'regla 2 (correo)' "${rutas[i]}"
  fi
done

exit 0
