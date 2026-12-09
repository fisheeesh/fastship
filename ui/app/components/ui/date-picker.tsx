import { CalendarDays } from "lucide-react"
import { useState } from "react"

import { Calendar } from "~/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/popover"
import { cn } from "~/lib/utils"

function toDate(value: string) {
  const [year, month, day] = value.split("-").map(Number)
  return year && month && day ? new Date(year, month - 1, day) : undefined
}

function toValue(date: Date) {
  const pad = (part: number) => String(part).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function startOfToday() {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

export function DatePicker({
  value,
  onChange,
  placeholder = "Pick a date",
  allowPast = false,
  className,
  ...props
}: Omit<React.ComponentProps<"button">, "value" | "onChange"> & {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  allowPast?: boolean
}) {
  const [open, setOpen] = useState(false)
  const selected = value ? toDate(value) : undefined
  const today = startOfToday()

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex h-11 min-h-11 w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-md border border-input bg-white px-3 text-left text-base outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-1 aria-invalid:ring-destructive data-[state=open]:border-ring md:text-sm dark:bg-input/30",
            className,
          )}
          {...props}
        >
          <CalendarDays className="size-4 shrink-0 text-muted-foreground" />
          {selected ? (
            <span className="truncate">
              {selected.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
            </span>
          ) : (
            <span className="truncate text-muted-foreground">{placeholder}</span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-auto p-0">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected ?? today}
          disabled={allowPast ? undefined : { before: today }}
          onSelect={(date) => {
            onChange(date ? toValue(date) : "")
            setOpen(false)
          }}
          autoFocus
        />
      </PopoverContent>
    </Popover>
  )
}
