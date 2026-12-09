import { AnimatePresence, motion } from "motion/react"
import { useEffect, useState } from "react"

import { CookieArt } from "~/components/brand/illustrations"
import { Button } from "~/components/ui/button"

const STORAGE_KEY = "fastship.cookies"

type Choice = "all" | "necessary"

export function CookieBanner() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try {
      setOpen(!localStorage.getItem(STORAGE_KEY))
    } catch {
      setOpen(false)
    }
  }, [])

  const choose = (choice: Choice) => {
    setOpen(false)
    try {
      localStorage.setItem(STORAGE_KEY, choice)
    } catch {
      return
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.section
          role="dialog"
          aria-labelledby="cookie-banner-title"
          aria-describedby="cookie-banner-body"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.3, delay: 0.8 } }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
          className="fixed inset-x-4 bottom-4 z-50 rounded-2xl border bg-card p-5 sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[380px]"
        >
          <div className="flex items-start gap-4">
            <CookieArt className="w-14 shrink-0" />
            <div className="min-w-0">
              <h2 id="cookie-banner-title" className="font-bold">
                Fresh cookies, anyone?
              </h2>
              <p id="cookie-banner-body" className="mt-1 text-sm leading-relaxed text-muted-foreground">
                We use cookies to keep things smooth and to learn what helps you ship faster.
              </p>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button onClick={() => choose("all")}>Accept all</Button>
            <Button variant="outline" onClick={() => choose("necessary")}>
              Only necessary
            </Button>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  )
}
