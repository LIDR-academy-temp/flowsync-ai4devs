/**
 * El único destino contra el que pueden correr las pruebas: el servicio
 * `db-test` de `compose.yaml`.
 *
 * Va escrito aquí y no leído del entorno a propósito: lo que se quiere detectar
 * es justo un entorno equivocado (una `DB_*` exportada en la terminal gana a
 * `.env.test`), y compararlo consigo mismo no detectaría nada.
 */
const TEST_DATABASE = {
  client: 'pg',
  host: '127.0.0.1',
  port: 54411,
  database: 'flowsync_test',
}

type ConnectionConfig = { client: string; connection?: unknown }

/**
 * Lanza si la conexión que Lucid va a usar no es la de pruebas. No abre ninguna
 * conexión: mira la configuración ya resuelta, así que falla antes de la primera
 * consulta.
 */
export function assertTestDatabase(config: ConnectionConfig | undefined): void {
  const target = (config?.connection ?? {}) as Record<string, unknown>

  const isTestDatabase =
    config?.client === TEST_DATABASE.client &&
    target.host === TEST_DATABASE.host &&
    Number(target.port) === TEST_DATABASE.port &&
    target.database === TEST_DATABASE.database

  if (isTestDatabase) return

  // Solo destino: ni usuario ni contraseña.
  const describe = (client: unknown, { host, port, database }: Record<string, unknown>) =>
    `${client ?? '?'} → ${host ?? '?'}:${port ?? '?'}/${database ?? '?'}`

  throw new Error(
    [
      'Pruebas abortadas antes de empezar: no apuntan a la base de pruebas.',
      `  conexión efectiva: ${describe(config?.client, target)}`,
      `  se exige:          ${describe(TEST_DATABASE.client, TEST_DATABASE)}`,
      'Suele ser una variable DB_* exportada en la terminal, que gana a `.env.test`.',
      'Usa `make test`, o ejecuta: unset DB_HOST DB_PORT DB_USER DB_PASSWORD DB_DATABASE',
    ].join('\n')
  )
}
