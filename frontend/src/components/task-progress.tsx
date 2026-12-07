import type { Task } from '@/lib/types'

type TaskProgressProps = {
  /**
   * Las tareas que se cargaron para la vista actual, con el estado que tienen
   * ahora mismo. No son solo las filas que se pintan: una tarea que se marca
   * como hecha sale de la vista por defecto, y si se dejara de contar la barra
   * nunca pasaría del 0 %. Se mide lo que había delante y cuánto se ha cerrado.
   */
  tasks: readonly Task[]
}

/**
 * Qué parte de lo que se está viendo está hecho. Se reinicia al cambiar de
 * filtro o recargar, porque la base es lo que se cargó para esta vista.
 */
export function TaskProgress({ tasks }: TaskProgressProps) {
  const total = tasks.length
  if (total === 0) return null

  const done = tasks.filter((task) => task.status === 'done').length
  const percent = Math.round((done / total) * 100)

  return (
    <div className="mb-4 grid gap-1.5">
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span id="task-progress-label" className="font-medium">
          Progreso
        </span>
        <span className="text-muted-foreground tabular-nums">
          {done} de {total} {total === 1 ? 'hecha' : 'hechas'} · {percent} %
        </span>
      </div>
      <div
        className="bg-progress/15 h-2 overflow-hidden rounded-full"
        role="progressbar"
        aria-labelledby="task-progress-label"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-valuetext={`${done} de ${total} tareas hechas (${percent} %)`}
      >
        <div
          className="bg-progress h-full rounded-full transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
