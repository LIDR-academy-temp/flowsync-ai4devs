import User from '#models/user'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'

/**
 * Cuándo una tarea está vencida. Cubre los siete scenarios del requisito
 * «Cuándo una tarea está vencida» de `openspec/specs/tasks/spec.md`, uno por
 * test.
 *
 * Todo entra por HTTP, como entra el cliente: la tarea se crea con
 * `POST /api/v1/tasks`, la fecha se fija con `PUT /api/v1/tasks/:id/due-date`,
 * el estado se cambia con `PATCH /api/v1/tasks/:id/status` y se consulta con
 * `GET /api/v1/tasks/:id`. Lo que se comprueba es el campo `isOverdue` del
 * cuerpo de la respuesta.
 *
 * El día de referencia va siempre explícito en el parámetro `today` y es una
 * fecha fija escrita a mano: ni se calcula ni se toma del reloj, así que el
 * resultado no depende del día en que se lance la suite.
 */
test.group('Tasks | vencimiento', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  const HOY = '2026-08-20'
  const AYER = '2026-08-19'
  const MANANA = '2026-08-21'
  const PASADA = '2026-08-01'

  /** Cuenta con sesión iniciada; devuelve su token. */
  async function sesion(client: any) {
    await User.create({ fullName: 'Ada Lovelace', email: 'ada@example.com', password: 'secreto123' })

    const login = await client
      .post('/api/v1/auth/login')
      .json({ email: 'ada@example.com', password: 'secreto123' })
    login.assertStatus(200)

    return login.body().data.token as string
  }

  /** Crea una tarea por la API y devuelve el id que da la respuesta. */
  async function crear(client: any, token: string) {
    const creada = await client
      .post('/api/v1/tasks')
      .header('Authorization', `Bearer ${token}`)
      .json({ title: 'Revisar el informe' })
    creada.assertStatus(201)

    return creada.body().data.id as number
  }

  function fijarFecha(client: any, token: string, id: number, dueDate: string | null) {
    return client
      .put(`/api/v1/tasks/${id}/due-date`)
      .qs({ today: HOY })
      .header('Authorization', `Bearer ${token}`)
      .json({ dueDate })
  }

  function cambiarEstado(client: any, token: string, id: number, status: string) {
    return client
      .patch(`/api/v1/tasks/${id}/status`)
      .qs({ today: HOY })
      .header('Authorization', `Bearer ${token}`)
      .json({ status })
  }

  function consultar(client: any, token: string, id: number, today = HOY) {
    return client
      .get(`/api/v1/tasks/${id}`)
      .qs({ today })
      .header('Authorization', `Bearer ${token}`)
  }

  /** Tarea no hecha con la fecha dada, ya fijada por la API. */
  async function tareaConFecha(client: any, token: string, dueDate: string) {
    const id = await crear(client, token)
    const fijada = await fijarFecha(client, token, id, dueDate)
    fijada.assertStatus(200)
    return id
  }

  test('una tarea no hecha con fecha del día anterior llega vencida', async ({
    client,
    assert,
  }) => {
    const token = await sesion(client)
    const id = await tareaConFecha(client, token, AYER)

    const response = await consultar(client, token, id)

    response.assertStatus(200)
    assert.notEqual(response.body().data.status, 'done')
    assert.isTrue(response.body().data.isOverdue)
  })

  test('vencer hoy todavía no es estar vencida', async ({ client, assert }) => {
    const token = await sesion(client)
    const id = await tareaConFecha(client, token, HOY)

    const response = await consultar(client, token, id)

    response.assertStatus(200)
    assert.notEqual(response.body().data.status, 'done')
    assert.isFalse(response.body().data.isOverdue)
  })

  test('una tarea con fecha futura no llega vencida', async ({ client, assert }) => {
    const token = await sesion(client)
    const id = await tareaConFecha(client, token, MANANA)

    const response = await consultar(client, token, id)

    response.assertStatus(200)
    assert.isFalse(response.body().data.isOverdue)
  })

  test('sin fecha no se vence nunca, por antigua que sea la tarea', async ({
    client,
    assert,
  }) => {
    const token = await sesion(client)
    const id = await crear(client, token)

    // «Creada hace semanas»: el día de referencia queda muy lejos de la
    // creación. Es un literal fijo, no una fecha calculada.
    const response = await consultar(client, token, id, '2099-12-31')

    response.assertStatus(200)
    assert.equal(response.body().data.status, 'pending')
    assert.isNull(response.body().data.dueDate)
    assert.isFalse(response.body().data.isOverdue)
  })

  test('darla por hecha la deja de vencer y conserva su fecha', async ({ client, assert }) => {
    const token = await sesion(client)
    const id = await tareaConFecha(client, token, PASADA)

    const antes = await consultar(client, token, id)
    antes.assertStatus(200)
    assert.isTrue(antes.body().data.isOverdue)

    const hecha = await cambiarEstado(client, token, id, 'done')
    hecha.assertStatus(200)

    const despues = await consultar(client, token, id)
    despues.assertStatus(200)
    assert.equal(despues.body().data.status, 'done')
    assert.isFalse(despues.body().data.isOverdue)
    assert.equal(despues.body().data.dueDate, antes.body().data.dueDate)
    assert.equal(despues.body().data.dueDate, PASADA)
  })

  test('una tarea hecha con la fecha pasada no llega vencida', async ({ client, assert }) => {
    const token = await sesion(client)
    const id = await tareaConFecha(client, token, PASADA)
    const hecha = await cambiarEstado(client, token, id, 'done')
    hecha.assertStatus(200)

    const response = await consultar(client, token, id)

    response.assertStatus(200)
    assert.equal(response.body().data.status, 'done')
    assert.equal(response.body().data.dueDate, PASADA)
    assert.isFalse(response.body().data.isOverdue)
  })

  test('aplazar resuelve el vencimiento en la misma respuesta del cambio', async ({
    client,
    assert,
  }) => {
    const token = await sesion(client)
    const id = await tareaConFecha(client, token, PASADA)

    const antes = await consultar(client, token, id)
    antes.assertStatus(200)
    assert.isTrue(antes.body().data.isOverdue)

    const aplazada = await fijarFecha(client, token, id, MANANA)

    aplazada.assertStatus(200)
    assert.equal(aplazada.body().data.dueDate, MANANA)
    assert.isFalse(aplazada.body().data.isOverdue)
  })
})
