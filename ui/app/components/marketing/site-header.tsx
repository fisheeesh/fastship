import { Menu } from "lucide-react"
import { useMotionValueEvent, useScroll } from "motion/react"
import { useState } from "react"
import { Link } from "react-router"

import { Logo } from "~/components/brand/logo"
import { ThemeToggle } from "~/components/theme/theme-toggle"
import { Button } from "~/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "~/components/ui/sheet"
import { useAuth } from "~/contexts/auth-context"
import { cn } from "~/lib/utils"

const NAV = [
  { label: "How it works", href: "/#process" },
  { label: "Features", href: "/#features" },
  { label: "Track a package", href: "/track" },
  { label: "FAQ", href: "/#faq" },
  { label: "Contact us", href: "/#contact" },
]

export function SiteHeader() {
  const { status } = useAuth()
  const signedIn = status === "authenticated"
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 8))

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-background/90 backdrop-blur transition-colors supports-[backdrop-filter]:bg-background/80",
        scrolled ? "border-border" : "border-transparent",
      )}
    >
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-5 md:px-8">
        <Link to="/" aria-label="FastShip home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-9 md:flex" aria-label="Main">
          {NAV.map((item) => (
            <Link
              key={item.label}
              to={item.href}
              className="text-sm font-medium text-foreground/75 transition-colors hover:text-navy"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          {signedIn ? (
            <Button asChild>
              <Link to="/dashboard">Open dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="outline" size="sm" className="border-navy text-navy">
                <Link to="/signup">Sign up</Link>
              </Button>
              <Link to="/login" className="px-1 text-sm font-semibold text-navy hover:underline">
                Log in
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 p-6" aria-describedby={undefined}>
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <Logo size="sm" />
              <nav className="mt-6 flex flex-col gap-1" aria-label="Mobile">
                {NAV.map((item) => (
                  <Link
                    key={item.label}
                    to={item.href}
                    onClick={closeMenu}
                    className="rounded-md px-2 py-2.5 font-medium hover:bg-muted"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-6 flex flex-col gap-2">
                {signedIn ? (
                  <Button asChild size="lg">
                    <Link to="/dashboard" onClick={closeMenu}>
                      Open dashboard
                    </Link>
                  </Button>
                ) : (
                  <>
                    <Button asChild size="lg">
                      <Link to="/signup" onClick={closeMenu}>
                        Sign up
                      </Link>
                    </Button>
                    <Button asChild size="lg" variant="outline">
                      <Link to="/login" onClick={closeMenu}>
                        Log in
                      </Link>
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
