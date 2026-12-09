import {
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PackagePlus,
  ScanQrCode,
  UserRound,
} from "lucide-react"
import { useState } from "react"
import { Navigate, NavLink, Outlet, useLocation } from "react-router"

import { LogoutDialog } from "~/components/app/logout-dialog"
import { Logo, LogoMark } from "~/components/brand/logo"
import { ThemeToggle } from "~/components/theme/theme-toggle"
import { Button } from "~/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "~/components/ui/sheet"
import { useAuth, type Role } from "~/contexts/auth-context"
import { cn } from "~/lib/utils"

type NavItem = { to: string; label: string; icon: typeof Package; end?: boolean }

function navFor(role: Role): NavItem[] {
  return [
    { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { to: "/shipments", label: "Shipments", icon: Package, end: true },
    role === "seller"
      ? { to: "/shipments/new", label: "New shipment", icon: PackagePlus }
      : { to: "/scan", label: "Scan & update", icon: ScanQrCode },
    { to: "/account", label: "Account", icon: UserRound },
  ]
}

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "FS"
  )
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { session } = useAuth()
  if (!session) return null

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between gap-2 px-5">
        <Logo size="sm" />
        <ThemeToggle className="size-8" />
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Dashboard">
        <p className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
          {session.role === "seller" ? "Seller" : "Delivery partner"}
        </p>
        {navFor(session.role).map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors",
                isActive ? "bg-navy-50 font-semibold text-navy" : "text-foreground/75 hover:bg-muted hover:text-foreground",
              )
            }
          >
            <Icon className="size-[18px]" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t p-3">
        <div className="flex items-center gap-3 rounded-md px-2 py-2">
          <span className="flex size-9 items-center justify-center rounded-full bg-navy text-sm font-bold text-white">
            {initials(session.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{session.name || "Your account"}</p>
            <p className="text-xs text-muted-foreground">
              {session.role === "seller" ? "Seller" : "Delivery partner"}
            </p>
          </div>
          <LogoutDialog>
            <Button variant="ghost" size="icon-sm" aria-label="Log out" title="Log out">
              <LogOut />
            </Button>
          </LogoutDialog>
        </div>
      </div>
    </div>
  )
}

function FullPageLoader() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-canvas">
      <div className="flex flex-col items-center gap-3">
        <LogoMark className="size-10 animate-pulse" />
        <p className="text-sm text-muted-foreground">Loading your workspace…</p>
      </div>
    </div>
  )
}

export default function AppLayout() {
  const { status } = useAuth()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  if (status === "loading") return <FullPageLoader />
  if (status === "anonymous") {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />
  }

  return (
    <div className="min-h-svh bg-canvas">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r bg-sidebar lg:block">
        <SidebarContent />
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-sidebar px-4 lg:hidden">
        <Logo size="sm" />
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open menu">
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 bg-sidebar p-0">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <SidebarContent onNavigate={() => setMenuOpen(false)} />
          </SheetContent>
        </Sheet>
      </header>

      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
