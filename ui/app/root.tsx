import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useState } from "react"
import {
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router"

import type { Route } from "./+types/root"
import "./app.css"
import { Logo } from "./components/brand/logo"
import { CookieBanner } from "./components/marketing/cookie-banner"
import { Button } from "./components/ui/button"
import { Toaster } from "./components/ui/sonner"
import { AuthProvider } from "./contexts/auth-context"
import { THEME_INIT_SCRIPT, ThemeProvider } from "./contexts/theme-context"

const SITE_URL = (import.meta.env.VITE_SITE_URL ?? "").replace(/\/$/, "")

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
]

export const meta: Route.MetaFunction = () => [
  { title: "FastShip ~ Delivery management for sellers and delivery partners" },
  {
    name: "description",
    content:
      "Create shipments, auto-assign a delivery partner by zip code, keep customers posted by email and SMS, and confirm every hand-over with a one-time code.",
  },
]

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#1f4e8c" />
        <meta property="og:site_name" content="FastShip" />
        <meta property="og:title" content="FastShip" />
        <meta property="og:description" content="Great products deserve a great arrival. Fast, friendly parcel delivery for online shops." />
        <meta property="og:image" content={`${SITE_URL}/og-image.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="FastShip: Delivering happiness, fast as a flash." />
        <meta name="twitter:card" content="summary_large_image" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function App() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 15_000, retry: 1, refetchOnWindowFocus: false },
        },
      }),
  )

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <Outlet />
          <Toaster />
          <CookieBanner />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let title = "Something went wrong"
  let details = "An unexpected error occurred. Try again in a moment."
  let stack: string | undefined

  if (isRouteErrorResponse(error)) {
    title = error.status === 404 ? "Page not found" : `Error ${error.status}`
    details =
      error.status === 404
        ? "The page you are looking for doesn't exist or was moved."
        : error.statusText || details
  } else if (import.meta.env.DEV && error instanceof Error) {
    details = error.message
    stack = error.stack
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-6 text-center">
      <Logo />
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="max-w-md text-muted-foreground">{details}</p>
      </div>
      <Button asChild size="lg">
        <Link to="/">Back to home</Link>
      </Button>
      {stack && (
        <pre className="max-w-3xl overflow-x-auto rounded-lg border bg-muted p-4 text-left text-xs">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  )
}
