import { CircleAlert, CircleCheck, Info } from "lucide-react"

import { cn } from "~/lib/utils"

const TONES = {
  error: { icon: CircleAlert, className: "bg-status-cancelled text-status-cancelled-fg" },
  success: { icon: CircleCheck, className: "bg-status-delivered text-status-delivered-fg" },
  info: { icon: Info, className: "bg-status-placed text-status-placed-fg" },
}

export function Notice({
  tone = "info",
  children,
  className,
}: {
  tone?: keyof typeof TONES
  children: React.ReactNode
  className?: string
}) {
  const { icon: Icon, className: toneClass } = TONES[tone]
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("flex items-start gap-2.5 rounded-md border border-current/15 px-3.5 py-3 text-sm", toneClass, className)}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div className="leading-relaxed">{children}</div>
    </div>
  )
}
