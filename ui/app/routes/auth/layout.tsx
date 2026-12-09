import { CircleCheck } from "lucide-react"
import { Link, Navigate, Outlet } from "react-router"

import { Logo } from "~/components/brand/logo"
import { ThemeToggle } from "~/components/theme/theme-toggle"
import { useAuth } from "~/contexts/auth-context"

const POINTS = [
  "Ship in minutes, we'll find the rider",
  "Your customers always know where their order is",
  "Every parcel lands in the right hands",
]

export default function AuthLayout() {
  const { status } = useAuth()

  if (status === "authenticated") return <Navigate to="/dashboard" replace />

  return (
    <div className="grid min-h-svh lg:grid-cols-[1fr_minmax(0,560px)] xl:grid-cols-[1fr_640px]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <header className="flex items-center justify-between">
          <Link to="/" aria-label="FastShip home">
            <Logo />
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              Back to site
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[420px]">
            <Outlet />
          </div>
        </main>

        <footer className="text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} FastShip. All rights reserved.
        </footer>
      </div>

      <aside className="relative hidden flex-col justify-between overflow-hidden bg-navy-surface p-12 text-white lg:flex">
        <div>
          <h2 className="max-w-sm text-[2rem] leading-tight font-bold">
            Every parcel, from checkout to doorstep.
          </h2>
          <ul className="mt-8 space-y-4">
            {POINTS.map((point) => (
              <li key={point} className="flex items-start gap-3 text-white/85">
                <CircleCheck className="mt-0.5 size-5 shrink-0 text-[#8fc8f5]" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto mt-10 flex aspect-square w-full max-w-[400px] items-end justify-center">
          <div className="absolute inset-4 rounded-full bg-white/8" />
          <div className="absolute inset-14 rounded-full bg-white/8" />
          <img
            src="/illustrations/order-delivered.svg"
            alt="A customer receiving a delivered parcel"
            className="relative w-[78%]"
          />
        </div>
      </aside>
    </div>
  )
}
