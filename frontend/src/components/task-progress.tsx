type TaskProgressProps = {
  done: number
  total: number
}

/**
 * Qué parte del trabajo del equipo está hecha.
 *
 * Cuenta todas las tareas del equipo y no solo las filas de la lista: la vista
 * por defecto deja fuera las hechas, así que contar lo visible daría siempre
 * 0 % —y marcar algo como hecho, que lo saca de la lista, nunca movería la
 * barra—. Por eso el rótulo dice «del equipo»: no depende del filtro.
 *
 * Solo usa tokens del tema (`bg-primary`, `bg-muted`), nunca colores de paleta.
 */
export function TaskProgress({ done, total }: TaskProgressProps) {
  // Redondeo hacia abajo: un 99,6 % no se anuncia como 100 % mientras quede
  // algo abierto.
  const percent = total > 0 ? Math.floor((done / total) * 100) : 0
  const summary =
    total === 1
      ? `${done} de 1 tarea hecha`
      : `${done} de ${total} tareas hechas`

  return (
    <div className="mb-6 grid gap-1.5">
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span id="task-progress-label" className="font-medium">
          Progreso del equipo
        </span>
        <span className="text-muted-foreground tabular-nums">
          {summary} · {percent} %
        </span>
      </div>
      <div
        className="bg-muted h-2 overflow-hidden rounded-full"
        role="progressbar"
        aria-labelledby="task-progress-label"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-valuetext={`${summary} (${percent} %)`}
      >
        <div
          className="bg-primary h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
