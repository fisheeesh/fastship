import { Mail } from "lucide-react"
import { Link } from "react-router"

import { GithubIcon } from "~/components/brand/github-icon"
import { Logo } from "~/components/brand/logo"
import { Button } from "~/components/ui/button"

export const REPO_URL = "https://github.com/fisheeesh/fastship"

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "How it works", href: "/#process" },
      { label: "Features", href: "/#features" },
      { label: "For delivery partners", href: "/#partners" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Log in", href: "/login" },
      { label: "Seller sign up", href: "/signup?role=seller" },
      { label: "Partner sign up", href: "/signup?role=partner" },
      { label: "Forgot password", href: "/forgot-password" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Track a package", href: "/track" },
      { label: "FAQ", href: "/#faq" },
      { label: "Contact us", href: "/#contact" },
    ],
  },
]

const SOCIAL = [
  { icon: Mail, href: "/#contact", label: "Contact us" },
  { icon: GithubIcon, href: REPO_URL, label: "GitHub" },
]

export function SiteFooter() {
  return (
    <footer className="overflow-hidden border-t bg-canvas">
      <div className="mx-auto max-w-6xl px-5 pt-16 md:px-8 md:pt-20">
        <div className="relative grid items-center overflow-hidden rounded-3xl bg-navy-surface text-white md:grid-cols-[1fr_340px]">
          <div className="relative px-7 py-10 md:py-14 md:pl-14">
            <h2 className="max-w-md text-3xl leading-tight font-bold md:text-[2.5rem]">Ready to deliver happiness?</h2>
            <p className="mt-4 max-w-md leading-relaxed text-white/75">
              Join the shops and riders already shipping with FastShip. Setting up takes about a minute.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="brand" className="[--btn-fill:#ffffff] hover:text-navy-surface">
                <Link to="/signup">Get started</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/40 bg-transparent text-white [--btn-fill:#ffffff] hover:text-navy-surface dark:bg-transparent"
              >
                <Link to="/track">Track a package</Link>
              </Button>
            </div>
          </div>
          <div className="relative hidden h-full min-h-[300px] items-end justify-center md:flex">
            <div className="absolute -right-16 -bottom-24 size-[380px] rounded-full bg-white/8" />
            <div className="absolute -right-2 -bottom-10 size-[250px] rounded-full bg-white/8" />
            <img
              src="/illustrations/order-delivered.svg"
              alt=""
              className="relative w-[230px] translate-y-3"
            />
          </div>
        </div>

        <div className="grid gap-12 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="space-y-5">
            <Logo />
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Helping online shops deliver happiness. Hand us your parcels and we'll bring every one of them
              to your customers' doors, fast and on time.
            </p>
            <div className="flex gap-2">
              {SOCIAL.map(({ icon: Icon, href, label }) => {
                const className =
                  "grid size-9 place-items-center rounded-full bg-card text-muted-foreground transition-colors hover:bg-navy hover:text-white"
                return href.startsWith("http") ? (
                  <a key={label} href={href} aria-label={label} title={label} target="_blank" rel="noreferrer" className={className}>
                    <Icon className="size-4" />
                  </a>
                ) : (
                  <Link key={label} to={href} aria-label={label} title={label} className={className}>
                    <Icon className="size-4" />
                  </Link>
                )
              })}
            </div>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="mb-4 text-sm font-semibold text-foreground">{column.title}</h3>
              <ul className="space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.href} className="text-sm text-muted-foreground transition-colors hover:text-navy">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2 border-t py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} FastShip. All rights reserved.</p>
          <p>Delivering happiness, fast as a flash.</p>
        </div>
      </div>

      <p
        aria-hidden="true"
        className="-mb-[0.2em] text-center font-sans text-[clamp(4rem,17vw,15rem)] leading-none font-bold text-navy/[0.07] select-none dark:text-white/[0.05]"
      >
        FastShip
      </p>
    </footer>
  )
}
