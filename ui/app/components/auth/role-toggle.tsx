import { Store, Truck } from "lucide-react"
import { motion } from "motion/react"
import { useId } from "react"
import { useSearchParams } from "react-router"

import type { Role } from "~/contexts/auth-context"
import { cn } from "~/lib/utils"

const OPTIONS: { value: Role; label: string; icon: typeof Store }[] = [
  { value: "seller", label: "Seller", icon: Store },
  { value: "partner", label: "Delivery partner", icon: Truck },
]

export function useRole(): [Role, (role: Role) => void] {
  const [params, setParams] = useSearchParams()
  const role: Role = params.get("role") === "partner" ? "partner" : "seller"

  const setRole = (next: Role) => {
    const updated = new URLSearchParams(params)
    updated.set("role", next)
    setParams(updated, { replace: true, preventScrollReset: true })
  }

  return [role, setRole]
}

export function RoleToggle({ role, onChange }: { role: Role; onChange: (role: Role) => void }) {
  const pillId = useId()

  return (
    <div role="radiogroup" aria-label="Account type" className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const active = role === value
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(value)}
            className={cn(
              "relative flex h-10 cursor-pointer items-center justify-center rounded-md text-sm font-semibold transition-colors duration-300",
              active ? "text-navy" : "text-muted-foreground hover:text-ink",
            )}
          >
            {active && (
              <motion.span
                layoutId={`role-pill-${pillId}`}
                className="absolute inset-0 rounded-md border border-border bg-card"
                transition={{ type: "spring", stiffness: 420, damping: 38 }}
              />
            )}
            <span className="relative flex items-center gap-2">
              <Icon className="size-4" />
              {label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
