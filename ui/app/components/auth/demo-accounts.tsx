import { LoaderCircle } from "lucide-react"

import { RiderArt, ShopArt } from "~/components/brand/illustrations"
import type { Role } from "~/contexts/auth-context"
import { cn } from "~/lib/utils"

export const DEMO_ACCOUNTS: Record<Role, { email: string; password: string; who: string; kind: string }> = {
  seller: { email: "seller@fastship.dev", password: "fastship123", who: "StandUP Goods", kind: "Demo seller" },
  partner: { email: "partner@fastship.dev", password: "fastship123", who: "Fish Rider", kind: "Demo partner" },
}

const ART: Record<Role, (props: { className?: string }) => React.ReactNode> = {
  seller: ShopArt,
  partner: RiderArt,
}

export function DemoAccounts({ onUse, pending }: { onUse: (role: Role) => void; pending: Role | null }) {
  return (
    <section aria-labelledby="demo-accounts">
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <h2 id="demo-accounts" className="text-xs font-medium text-muted-foreground">
          or explore a demo account
        </h2>
        <span className="h-px flex-1 bg-border" />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {(Object.keys(DEMO_ACCOUNTS) as Role[]).map((role) => {
          const demo = DEMO_ACCOUNTS[role]
          const Art = ART[role]
          const loading = pending === role
          return (
            <button
              key={role}
              type="button"
              disabled={pending !== null}
              onClick={() => onUse(role)}
              aria-label={`Log in as ${demo.who}, the ${demo.kind.toLowerCase()} account`}
              className={cn(
                "flex cursor-pointer flex-col items-center rounded-xl border bg-card px-3 pt-2 pb-4 text-center transition-colors outline-none",
                "hover:border-navy hover:bg-sky-50 focus-visible:border-navy focus-visible:ring-1 focus-visible:ring-navy",
                "disabled:cursor-default disabled:opacity-60",
                loading && "border-navy bg-sky-50 disabled:opacity-100",
              )}
            >
              <Art className="w-28" />
              <span className="mt-1 text-sm font-semibold">{demo.who}</span>
              <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                {loading && <LoaderCircle className="size-3.5 animate-spin" />}
                {loading ? "Logging in…" : demo.kind}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
