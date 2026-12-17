import { defineConfig } from '@adonisjs/otel'
import env from '#start/env'

/**
 * Trazas, métricas y logs por OTLP. Sin OTEL_EXPORTER_OTLP_ENDPOINT se envían a
 * http://localhost:4318, el servicio `observability` de compose.yaml
 * (`docker compose up -d observability`, interfaz en http://localhost:3000).
 * Con NODE_ENV=test el paquete no se activa.
 */
export default defineConfig({
  serviceName: env.get('APP_NAME', 'flowsync-backend'),
  serviceVersion: env.get('APP_VERSION', '0.0.0'),
  environment: env.get('APP_ENV', 'development'),
})
