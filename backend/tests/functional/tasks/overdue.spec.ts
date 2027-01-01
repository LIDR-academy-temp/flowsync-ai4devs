import User from '#models/user'
import Task from '#models/task'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import { DateTime } from 'luxon'
import type { Assert } from '@japa/assert'

/**
 * Cuándo una tarea está vencida. Un test por cada uno de los siete scenarios del
 * requisito del mismo nombre en `openspec/specs/tasks/spec.md`.
 *
 * Cada aserción empieza por una de dos etiquetas:
 *
 * - `PRECONDICIÓN:` el escenario no se ha llegado a montar. Si falla, el test no
 *   dice nada sobre la regla.
 * - `CONTRATO:` el escenario está montado y la respuesta no cumple el requisito.
 *
 * Ojo al leer un verde: un `isOverdue: false` también lo devolvería una
 * implementación que nunca marcara nada como vencido.
 */
test.group('Tasks | vencida', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  const HOY = '2026-08-20'
  const AYER = '2026-08-19'
  const MANANA = '2026-08-21'

  type Tarea = { token: string; id: number }

  /** Deja una cuenta con sesión y una tarea suya recién creada: `pending` y sin fecha. */
  async function crearTarea(client: any, assert: Assert): Promise<Tarea> {
    const credenciales = { email: 'ada@example.com', password: 'secreto123' }
    await User.create({ fullName: 'Ada Lovelace', ...credenciales })

    const login = await client.post('/api/v1/auth/login').json(credenciales)
    assert.strictEqual(login.status(), 200, 'PRECONDICIÓN: el login no devolvió 200')
    const token = login.body().data.token as string

    const creada = await client
      .post('/api/v1/tasks')
      .header('Authorization', `Bearer ${token}`)
      .json({ title: 'Revisar el informe' })
    assert.strictEqual(creada.status(), 201, 'PRECONDICIÓN: POST /tasks no devolvió 201')
    assert.isNumber(creada.body().data.id, 'PRECONDICIÓN: POST /tasks no devolvió data.id')

    return { token, id: creada.body().data.id as number }
  }

  /** `PUT /tasks/:id/due-date`. Devuelve el `data` de esa misma respuesta. */
  async function ponerFecha(client: any, assert: Assert, { token, id }: Tarea, dueDate: string) {
    const response = await client
      .put(`/api/v1/tasks/${id}/due-date`)
      .header('Authorization', `Bearer ${token}`)
      .json({ dueDate, today: HOY })
    assert.strictEqual(
      response.status(),
      200,
      `PRECONDICIÓN: PUT /due-date (${dueDate}) no devolvió 200: ${JSON.stringify(response.body())}`
    )

    return response.body().data
  }

  /** `PATCH /tasks/:id/status` a `done`. Su respuesta no informa del vencimiento. */
  async function darPorHecha(client: any, assert: Assert, { token, id }: Tarea) {
    const response = await client
      .patch(`/api/v1/tasks/${id}/status`)
      .header('Authorization', `Bearer ${token}`)
      .json({ status: 'done' })
    assert.strictEqual(
      response.status(),
      200,
      `PRECONDICIÓN: PATCH /status no devolvió 200: ${JSON.stringify(response.body())}`
    )
  }

  /** `GET /tasks/:id` mirando desde el día de referencia. */
  async function consultar(client: any, assert: Assert, { token, id }: Tarea) {
    const response = await client
      .get(`/api/v1/tasks/${id}`)
      .qs({ today: HOY })
      .header('Authorization', `Bearer ${token}`)
    assert.strictEqual(
      response.status(),
      200,
      `PRECONDICIÓN: GET /tasks/:id no devolvió 200: ${JSON.stringify(response.body())}`
    )
    assert.strictEqual(response.body().data.id, id, 'PRECONDICIÓN: GET devolvió otra tarea')

    return response.body().data
  }

  /**
   * Comprueba que la `dueDate` de un `GET` es el día de calendario `dia`. Solo
   * admite dos representaciones, cada una comparada de forma exacta:
   *
   * 1. `AAAA-MM-DD`, la que pide la spec.
   * 2. ISO con hora, únicamente si es la medianoche de ese día tal como la
   *    construye el driver `pg` al leer una columna `date`, en el mismo proceso
   *    que sirve la petición. No se convierte lo recibido a ninguna zona: se
   *    compara la cadena entera con la que correspondería al día esperado.
   *
   * La segunda incumple «La fecha es un día, no un instante», que es de otro
   * requisito: no hace fallar estos tests, pero se avisa en la salida.
   *
   * Las respuestas de `PUT` no pasan por aquí: se les exige `AAAA-MM-DD`.
   */
  function comprobarDiaEnGet(
    assert: Assert,
    recibido: unknown,
    dia: string,
    etiqueta: 'PRECONDICIÓN' | 'CONTRATO'
  ) {
    const descripcion = `dueDate del GET: se esperaba el día ${dia} y llegó ${JSON.stringify(recibido)}`

    if (typeof recibido === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(recibido)) {
      assert.strictEqual(recibido, dia, `${etiqueta}: ${descripcion}`)
      return
    }

    if (
      typeof recibido === 'string' &&
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(recibido)
    ) {
      const [anio, mes, diaDelMes] = dia.split('-').map(Number)
      const medianocheDelDriver = new Date(anio, mes - 1, diaDelMes).toISOString()

      assert.strictEqual(recibido, medianocheDelDriver, `${etiqueta}: ${descripcion}`)
      console.warn(
        `AVISO DE SERIALIZACIÓN: GET /tasks/:id devolvió dueDate ${recibido} en lugar de ${dia}`
      )
      return
    }

    assert.fail(`${etiqueta}: formato inesperado. ${descripcion}`)
  }

  test('Escenario 1 | fecha del día anterior', async ({ client, assert }) => {
    const tarea = await crearTarea(client, assert)
    await ponerFecha(client, assert, tarea, AYER)

    const detalle = await consultar(client, assert, tarea)

    assert.strictEqual(detalle.status, 'pending', 'PRECONDICIÓN: la tarea no está pendiente')
    comprobarDiaEnGet(assert, detalle.dueDate, AYER, 'PRECONDICIÓN')

    assert.isTrue(
      detalle.isOverdue,
      `CONTRATO: GET debe marcar vencida una tarea de ayer; isOverdue=${detalle.isOverdue}, dueDate recibida=${JSON.stringify(detalle.dueDate)}`
    )
  })

  test('Escenario 2 | vencer hoy todavía no es estar vencida', async ({ client, assert }) => {
    const tarea = await crearTarea(client, assert)
    await ponerFecha(client, assert, tarea, HOY)

    const detalle = await consultar(client, assert, tarea)

    assert.strictEqual(detalle.status, 'pending', 'PRECONDICIÓN: la tarea no está pendiente')
    comprobarDiaEnGet(assert, detalle.dueDate, HOY, 'PRECONDICIÓN')

    assert.isFalse(detalle.isOverdue, 'CONTRATO: GET no debe marcar vencida una tarea de hoy')
  })

  test('Escenario 3 | fecha futura', async ({ client, assert }) => {
    const tarea = await crearTarea(client, assert)
    await ponerFecha(client, assert, tarea, MANANA)

    const detalle = await consultar(client, assert, tarea)

    assert.strictEqual(detalle.status, 'pending', 'PRECONDICIÓN: la tarea no está pendiente')
    comprobarDiaEnGet(assert, detalle.dueDate, MANANA, 'PRECONDICIÓN')

    assert.isFalse(detalle.isOverdue, 'CONTRATO: GET no debe marcar vencida una tarea futura')
  })

  test('Escenario 4 | sin fecha no se vence nunca', async ({ client, assert }) => {
    const tarea = await crearTarea(client, assert)

    // `POST` fecha la creación con el reloj real, así que la antigüedad se fija
    // en el modelo: cuatro semanas antes del día de referencia.
    const creadaEl = DateTime.fromISO('2026-07-23T12:00:00.000Z')
    const guardada = await Task.findOrFail(tarea.id)
    guardada.createdAt = creadaEl
    await guardada.save()

    const detalle = await consultar(client, assert, tarea)

    assert.strictEqual(detalle.status, 'pending', 'PRECONDICIÓN: la tarea no está pendiente')
    assert.isNull(detalle.dueDate, 'PRECONDICIÓN: la tarea no debía tener fecha')
    assert.strictEqual(
      DateTime.fromISO(detalle.createdAt).toMillis(),
      creadaEl.toMillis(),
      `PRECONDICIÓN: no se aplicó la antigüedad; createdAt=${detalle.createdAt}`
    )

    assert.isFalse(detalle.isOverdue, 'CONTRATO: una tarea sin fecha no vence por antigua que sea')
  })

  test('Escenario 5 | darla por hecha la deja de vencer', async ({ client, assert }) => {
    const tarea = await crearTarea(client, assert)
    const antes = await ponerFecha(client, assert, tarea, AYER)

    assert.isTrue(antes.isOverdue, 'PRECONDICIÓN: la tarea no estaba vencida antes de hacerla')
    assert.strictEqual(antes.dueDate, AYER, 'PRECONDICIÓN: PUT no dejó la fecha de ayer')

    await darPorHecha(client, assert, tarea)
    const detalle = await consultar(client, assert, tarea)

    assert.strictEqual(detalle.status, 'done', 'PRECONDICIÓN: la tarea no quedó hecha')

    assert.isFalse(detalle.isOverdue, 'CONTRATO: una tarea hecha deja de estar vencida')
    comprobarDiaEnGet(assert, detalle.dueDate, AYER, 'CONTRATO')
  })

  test('Escenario 6 | una tarea hecha con la fecha pasada', async ({ client, assert }) => {
    const tarea = await crearTarea(client, assert)
    await darPorHecha(client, assert, tarea)
    const delPut = await ponerFecha(client, assert, tarea, AYER)

    assert.strictEqual(delPut.status, 'done', 'PRECONDICIÓN: PUT no devolvió la tarea hecha')
    assert.strictEqual(delPut.dueDate, AYER, 'PRECONDICIÓN: PUT no dejó la fecha de ayer')

    const delGet = await consultar(client, assert, tarea)

    assert.strictEqual(delGet.status, 'done', 'PRECONDICIÓN: la tarea no está hecha')
    comprobarDiaEnGet(assert, delGet.dueDate, AYER, 'PRECONDICIÓN')

    // Una sola aserción sobre las dos respuestas: si fuera primero una y luego
    // otra, el fallo de la primera dejaría la segunda sin observar, y un GET
    // correcto no debe tapar un PUT que no lo es.
    assert.deepEqual(
      { put: delPut.isOverdue, get: delGet.isOverdue },
      { put: false, get: false },
      `CONTRATO: una tarea hecha no llega vencida; isOverdue en PUT /due-date=${delPut.isOverdue}, en GET /tasks/:id=${delGet.isOverdue}`
    )
  })

  test('Escenario 7 | aplazar resuelve el vencimiento', async ({ client, assert }) => {
    const tarea = await crearTarea(client, assert)
    const antes = await ponerFecha(client, assert, tarea, AYER)

    assert.isTrue(antes.isOverdue, 'PRECONDICIÓN: la tarea no estaba vencida antes de aplazarla')
    assert.strictEqual(antes.dueDate, AYER, 'PRECONDICIÓN: PUT no dejó la fecha de ayer')
    assert.strictEqual(antes.status, 'pending', 'PRECONDICIÓN: la tarea no está pendiente')

    const aplazada = await ponerFecha(client, assert, tarea, MANANA)

    assert.isFalse(
      aplazada.isOverdue,
      'CONTRATO: la respuesta del propio aplazamiento ya no debe marcarla vencida'
    )
    assert.strictEqual(aplazada.dueDate, MANANA, 'CONTRATO: la fecha no es la nueva')
    assert.strictEqual(aplazada.status, 'pending', 'CONTRATO: aplazar no cambia el estado')
  })
})
