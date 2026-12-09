import type { ShipmentEventRead } from "~/lib/client"
import { cn, formatDateTime, STATUS_META } from "~/lib/utils"

export function Timeline({ events }: { events: ShipmentEventRead[] }) {
  const ordered = [...events].reverse()

  return (
    <ol className="relative">
      {ordered.map((event, index) => {
        const meta = STATUS_META[event.status]
        const latest = index === 0
        return (
          <li key={event.id} className="relative flex gap-4 pb-6 last:pb-0">
            {index < ordered.length - 1 && (
              <span className="absolute top-6 bottom-1 left-[9.5px] w-px bg-border" aria-hidden="true" />
            )}
            <span
              aria-hidden="true"
              className={cn(
                "relative mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                latest ? meta.dot : "border-2 border-border bg-card",
              )}
            >
              <span className={cn("block rounded-full", latest ? "size-2 bg-card" : "size-1.5 bg-muted-foreground/50")} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <p className={cn("font-semibold", latest ? "text-foreground" : "text-foreground/80")}>{meta.label}</p>
                <time className="text-xs text-muted-foreground" dateTime={event.created_at}>
                  {formatDateTime(event.created_at)}
                </time>
              </div>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {event.description} · zip {event.location}
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
