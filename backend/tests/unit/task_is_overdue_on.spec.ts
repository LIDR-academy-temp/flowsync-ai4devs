import Task from '#models/task'
import { test } from '@japa/runner'

/**
 * Bordes de `Task.isOverdueOn(referenceDay)`, sin servidor y sin base de datos:
 * la tarea se construye en memoria con `new Task()` y nunca se guarda.
 *
 * La regla (requisito «Cuándo una tarea está vencida» de
 * `openspec/specs/tasks/spec.md`): vencida si, y solo si, tiene fecha, esa fecha
 * es **anterior** al día de referencia y su estado no es `done`.
 *
 * El día de referencia es siempre una fecha fija escrita a mano, nunca el reloj.
 */
test.group('Task.isOverdueOn', () => {
  const HOY = '2026-08-20'
  const AYER = '2026-08-19'
  const MANANA = '2026-08-21'

  /** Tarea en memoria; `dueDate` admite lo que pueda llegar en tiempo de ejecución. */
  function tarea(dueDate: string | Date | null, status: Task['status'] = 'pending') {
    const task = new Task()
    task.status = status
    // El tipo declarado es `string | null`, pero el valor puede llegar como Date.
    task.dueDate = dueDate as string | null
    return task
  }

  test('fecha anterior al día de referencia y sin hacer: vencida', ({ assert }) => {
    assert.isTrue(tarea(AYER, 'pending').isOverdueOn(HOY))
    assert.isTrue(tarea(AYER, 'in_progress').isOverdueOn(HOY))
  })

  test('fecha exactamente igual al día de referencia: no vencida', ({ assert }) => {
    assert.isFalse(tarea(HOY).isOverdueOn(HOY))
  })

  test('fecha posterior al día de referencia: no vencida', ({ assert }) => {
    assert.isFalse(tarea(MANANA).isOverdueOn(HOY))
  })

  test('sin fecha: no vencida', ({ assert }) => {
    assert.isFalse(tarea(null).isOverdueOn(HOY))
  })

  test('tarea ya hecha con la fecha pasada: no vencida', ({ assert }) => {
    assert.isFalse(tarea(AYER, 'done').isOverdueOn(HOY))
  })

  /**
   * Fuera de la spec. El driver `pg`, sin un parser de tipos configurado, entrega
   * las columnas `date` como objetos `Date` a medianoche **local**; por eso el
   * objeto se construye con `new Date(año, mes, día)` y no a partir de un texto
   * ISO (que sería medianoche UTC). La regla tiene que dar lo mismo en las dos
   * formas, en cada borde.
   */
  test('da lo mismo con la fecha como texto o como objeto Date', ({ assert }) => {
    const casos: Array<[string, string, Date]> = [
      ['anterior', AYER, new Date(2026, 7, 19)],
      ['igual', HOY, new Date(2026, 7, 20)],
      ['posterior', MANANA, new Date(2026, 7, 21)],
    ]

    for (const [borde, comoTexto, comoDate] of casos) {
      assert.equal(
        tarea(comoDate).isOverdueOn(HOY),
        tarea(comoTexto).isOverdueOn(HOY),
        `borde «${borde}»: Date y texto no coinciden`
      )
    }

    assert.isTrue(tarea(new Date(2026, 7, 19)).isOverdueOn(HOY), 'un Date de ayer debe vencer')
  })
})
