import { cn } from "~/lib/utils"

const SHAPES = {
  wave: "M421 68c58 50 66 141 49 216-17 76-60 136-131 158-71 23-170 8-238-40C33 354-5 270 4 193 14 116 71 45 150 17 229-12 363 18 421 68Z",
  hill: "M38 245C14 168 42 72 122 33c80-39 213-22 290 33 77 56 98 151 70 222-28 72-104 120-194 124-91 4-226-90-250-167Z",
}

export function Blob({
  shape = "wave",
  className,
}: {
  shape?: keyof typeof SHAPES
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 480 460"
      aria-hidden="true"
      className={cn("pointer-events-none absolute", className)}
    >
      <path d={SHAPES[shape]} fill="currentColor" />
    </svg>
  )
}

export function Cloud({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 48" aria-hidden="true" className={cn("pointer-events-none absolute", className)}>
      <path
        d="M24 44h76a18 18 0 0 0 0-36 26 26 0 0 0-49-2 20 20 0 0 0-27 19A10 10 0 0 0 24 44Z"
        fill="currentColor"
      />
    </svg>
  )
}
