import Task, { type TaskStatus } from '#models/task'
import { test } from '@japa/runner'
import type { Assert } from '@japa/assert'

/**
 * Los bordes de `Task.isOverdueOn`, llamada directamente: sin servidor, sin
 * petición y sin base de datos. Las instancias se crean con `new Task()` y no
 * se guardan nunca.
 *
 * Los cinco primeros casos salen del requisito «Cuándo una tarea está vencida»
 * de `openspec/specs/tasks/spec.md`. El sexto no lo pide ningún requisito de
 * producto: sale de cómo llega el dato en ejecución.
 */
test.group('Unit | Task.isOverdueOn', () => {
  const HOY = '2026-08-20'
  const AYER = '2026-08-19'
  const MANANA = '2026-08-21'

  /**
   * Una tarea en memoria. `dueDate` se asigna siempre, también cuando es `null`:
   * sin asignar valdría `undefined`, que no es «sin fecha».
   */
  function tarea(assert: Assert, status: TaskStatus, dueDate: string | null): Task {
    const instancia = new Task()
    instancia.status = status
    instancia.dueDate = dueDate

    assert.isFalse(instancia.$isPersisted, 'PRECONDICIÓN: la tarea no debe estar persistida')
    assert.strictEqual(instancia.status, status, 'PRECONDICIÓN: no se asignó el estado')
    assert.strictEqual(instancia.dueDate, dueDate, 'PRECONDICIÓN: no se asignó la fecha')

    return instancia
  }

  test('Caso 1 | pendiente con fecha anterior: vencida', ({ assert }) => {
    const pendiente = tarea(assert, 'pending', AYER)

    assert.isTrue(
      pendiente.isOverdueOn(HOY),
      `CONTRATO: ${AYER} como texto, mirada el ${HOY}, debe estar vencida`
    )
  })

  test('Caso 2 | pendiente que vence hoy: no vencida', ({ assert }) => {
    const pendiente = tarea(assert, 'pending', HOY)

    assert.isFalse(
      pendiente.isOverdueOn(HOY),
      `CONTRATO: ${HOY} como texto, mirada el ${HOY}, no debe estar vencida`
    )
  })

  test('Caso 3 | pendiente con fecha posterior: no vencida', ({ assert }) => {
    const pendiente = tarea(assert, 'pending', MANANA)

    assert.isFalse(
      pendiente.isOverdueOn(HOY),
      `CONTRATO: ${MANANA} como texto, mirada el ${HOY}, no debe estar vencida`
    )
  })

  test('Caso 4 | pendiente sin fecha: no vencida', ({ assert }) => {
    const sinFecha = tarea(assert, 'pending', null)

    assert.isFalse(sinFecha.isOverdueOn(HOY), 'CONTRATO: una tarea sin fecha no vence')
  })

  test('Caso 5 | hecha con fecha anterior: no vencida', ({ assert }) => {
    const hecha = tarea(assert, 'done', AYER)

    assert.isFalse(
      hecha.isOverdueOn(HOY),
      `CONTRATO: una tarea done con fecha ${AYER} no debe estar vencida el ${HOY}`
    )
  })

  /**
   * Una tarea pendiente cuya `dueDate` es un `Date`, como la deja el driver `pg`
   * al leer una columna `date` (no hay ningún conversor configurado).
   *
   * El cast existe porque el esquema generado declara `string | null` y en
   * ejecución el valor leído de la base es un `Date`. No sale de esta función.
   */
  function tareaConFechaDate(assert: Assert, fecha: Date): Task {
    const instancia = tarea(assert, 'pending', null)
    instancia.dueDate = fecha as unknown as string

    assert.instanceOf(instancia.dueDate, Date, 'PRECONDICIÓN: dueDate no quedó como Date')

    return instancia
  }

  test('Caso 6 | la fecha como texto y como Date da el mismo resultado', ({ assert }) => {
    // Año, mes (desde 0) y día locales: la medianoche local que construye el
    // parser de `pg`, y el mismo día de calendario en cualquier zona.
    const casos = [
      { dia: AYER, fecha: new Date(2026, 7, 19), vencida: true },
      { dia: HOY, fecha: new Date(2026, 7, 20), vencida: false },
      { dia: MANANA, fecha: new Date(2026, 7, 21), vencida: false },
    ]

    const observado = casos.map(({ dia, fecha }) => {
      assert.deepEqual(
        [fecha.getFullYear(), fecha.getMonth() + 1, fecha.getDate()],
        dia.split('-').map(Number),
        `PRECONDICIÓN: el Date no representa el día ${dia}`
      )

      return {
        dia,
        texto: tarea(assert, 'pending', dia).isOverdueOn(HOY),
        date: tareaConFechaDate(assert, fecha).isOverdueOn(HOY),
      }
    })

    // Se compara cada representación con el valor esperado, y no solo entre sí:
    // dos resultados igual de equivocados también serían «equivalentes». Va todo
    // en una aserción para que el fallo enseñe los tres días a la vez.
    const esperado = casos.map(({ dia, vencida }) => ({ dia, texto: vencida, date: vencida }))
    const resumen = (filas: typeof esperado) =>
      filas.map(({ dia, texto, date }) => `${dia}: texto=${texto}, Date=${date}`).join('; ')

    assert.deepEqual(
      observado,
      esperado,
      `CONTRATO: mirando el ${HOY}. Observado [${resumen(observado)}]. Esperado [${resumen(esperado)}]`
    )
  })
})
