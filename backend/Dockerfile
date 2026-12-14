# syntax=docker/dockerfile:1
#
# Imagen de la API de FlowSync (AdonisJS 7). Se construye y se prueba desde la
# raíz con `make image` y `make image-run`.
#
# Dos etapas:
#   1. build: instala TODAS las dependencias (las de desarrollo traen TypeScript
#      y el assembler) y compila con `npm run build`, que deja en build/ el JS,
#      el package.json y el package-lock.json.
#   2. runtime: parte de una imagen limpia, copia solo build/ e instala ahí las
#      dependencias de producción. No viajan el código TypeScript, ni las
#      dependencias de desarrollo, ni ningún .env (además los excluye .dockerignore).
#
# Aquí no hay ninguna variable de entorno con valor: NODE_ENV, APP_KEY, la base
# de datos, HOST, PORT... llegan al arrancar el contenedor (`--env-file`, `-e`).

# --- 1. Construcción ---------------------------------------------------------
FROM node:24-alpine AS build

WORKDIR /app

# Primero solo los manifiestos, para que la capa de `npm ci` se reaproveche
# mientras no cambien las dependencias.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# `node ace build` no arranca la aplicación, así que no necesita ningún .env.
# COPY conserva los permisos del contexto: si el clon se hizo con umask 077,
# build/package.json (que el assembler copia tal cual) llega como 600 y el
# usuario `node` de la etapa final no puede leerlo. Se dejan legibles (no
# escribibles) para todos; la etapa final los copia con esos permisos.
RUN npm run build \
 && chmod -R a+rX build

# --- 2. Ejecución ------------------------------------------------------------
FROM node:24-alpine AS runtime

WORKDIR /app

# Los ficheros quedan de root y de solo lectura para el proceso: la API no
# escribe en disco (sesión en cookie, logs a stdout).
COPY --from=build /app/build ./

RUN npm ci --omit=dev \
 && npm cache clean --force

# Usuario sin privilegios que ya trae la imagen oficial de Node.
USER node

EXPOSE 3333

CMD ["node", "bin/server.js"]
