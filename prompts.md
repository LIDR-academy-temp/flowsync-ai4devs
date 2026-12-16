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

---

## Prompt 1

**Modelo:** Sonnet 5.5
**Herramienta:** Claude Code

```
cada prompt que escriba, guardalo en prompts.md, de la raiz. Seguí las
  indicaciones del archivo para guardar el formato. Borrá el ejemplo y agregá
  cada prompt en orden
```

## Prompt 2

**Modelo:** Sonnet 5.5
**Herramienta:** Claude Code

```
Crear la imagen de /backend (API) y escribí los atajos en Makefile para poder invocarla. Para ello:
1. Escribí el archivo backend/Dockerfile multietapa:
- Etapa de Construcción: la misma línea de Node que exige el proyecto (24), npm ci con todas las dependencias y npm run build, que en AdonisJS deja la aplicación compilada en build/
- Etapa Final: una imagen base de Node 24 lo más pequeña posible, solo build/, y dentro de build/ las dependencias de producción (npm ci --omit=dev). No agregar a la imagen final ni el código fuente, ni las dependencias de desarrollo, ni ningún .env.
Escribí el archivo backend/.dockerignore, más tres atajos en el Makefile de la raíz. Lo que tiene que cumplir, porque es lo que cumple el del directo:
2. Escribí el archivo .dockerignore, que deje fuera de la imagen a node_modules, build, tmp y cualquier .env.
3. Agregar a Makefile los 3 siguientes atajos con estos nombres:
    - image: construye la imagen con la etiqueta flowsync-api:local
    - image-run:  arranca en segundo plano con el nombre de contenedor flowsync-api-local, publicando el puerto IMAGE_PORT (por defecto 3334) sobre el 3333 del contenedor, pasándole backend/.env como fichero de entorno y forzando encima tres valores (HOST=0.0.0.0 y DB_HOST=host.docker.internal, porque dentro del contenedor localhost es el propio contenedor, y APP_URL=http://localhost:<IMAGE_PORT>, porque Docker no expande el ${HOST}:${PORT} que ese fichero usa), y termina con un curl -s a la raíz del puerto publicado
    - image-stop: para y borra el contenedor
4. Corre como usuario sin privilegios, expone el 3333 y arranca con node bin/server.js. Ninguna variable de entorno con valor dentro del Dockerfile: la configuración entra al arrancar el contenedor, no al construir la imagen.
```

## Prompt 3

**Modelo:** Sonnet 5.5
**Herramienta:** Claude Code

```
make image
```

## Prompt 4

**Modelo:** Sonnet 5.5
**Herramienta:** Claude Code

```
docker run --rm flowsync-api:local
```

**Qué salió:** falló como se esperaba: sin variables de entorno la validación de `start/env.ts` aborta el arranque.

## Prompt 5

**Modelo:** Sonnet 5.5
**Herramienta:** Claude Code

```
make image-run
```

## Prompt 6

**Modelo:** Sonnet 5.5
**Herramienta:** Claude Code

```
make image-stop
```

## Prompt 7

**Modelo:** Sonnet 5.5
**Herramienta:** Claude Code

```
compiar todos los prompts anteriores en el archivo prompts.md. Seguir el formato del ejemplo y luego borrarlo. Agregarlos en el orden que se ejecutaron
```

## Prompt 8

**Modelo:** Sonnet 5.5
**Herramienta:** Claude Code

```
Escribí el archivo .github/workflows/ci.yml y un atajo ci-lint en el Makefile de la raíz:
ci.yml debe tener el mismo estilo que los workflows existentes en .github/workflows. Leelos antes y no repitas lo que hacen. 

ci-lint valida todos los workflows de .github/workflows/ con actionlint sin instalar nada: usa su imagen oficial de Docker, rhysd/actionlint:1.7.12, montando la raíz del repositorio y con -color. 

El workflow tiene cinco trabajos:
1. test: ¿la suite del backend pasa en una máquina limpia? PostgreSQL como contenedor de servicio con la imagen pgvector/pgvector:pg17 publicada en el puerto 54411, que es el que backend/.env.test ya espera. make test, ni un node ace a mano. Las variables que backend/start/env.ts exige y que no están en .env.test van en el entorno del trabajo, como hace openapi.yml.
2. image: ¿el artefacto se puede fabricar desde cero? make image. Sin arrancar el contenedor: este trabajo afirma que la imagen se construye, no que arranque, y ese límite tiene que estar escrito en un comentario.
3. lint-workflows: ¿los propios archivos del pipeline son válidos? make ci-lint.
4. infra-plan: ¿qué cambiaría en la infraestructura si este cambio se fusiona? Solo en pull requests que toquen .railway/**, y solo si el pull request viene del propio repositorio y no de un fork, porque un fork no recibe los secretos. Con la acción oficial railwayapp/config en su versión v1.2.0, command: plan y el token en el secreto RAILWAY_TOKEN, para que el plan se publique como comentario del pull request.
5. infra-apply: el mismo plan, con command: apply, solo cuando el pull request se fusiona.

Reglas para todo el archivo: 
- permisos mínimos declarados por trabajo, nunca write-all; 
- cada acción de terceros fijada a su SHA de commit completo (Secure Hash Algorithm, el identificador de un commit), con la etiqueta de versión en un comentario al lado y resuelto por red, no de memoria; 
- test, image y lint-workflows en paralelo; 
- la ejecución anterior cancelada si llega otro push a la misma rama; 
- recuento de tests publicado en el resumen de la ejecución, no en un echo que se pierde en el registro.
```
