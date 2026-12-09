import { useState } from "react"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "~/components/ui/alert-dialog"
import { Button } from "~/components/ui/button"
import { useAuth } from "~/contexts/auth-context"

export function LogoutDialog({ children }: { children: React.ReactNode }) {
  const { logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)

  return (
    <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="font-bold">Log out of FastShip?</AlertDialogTitle>
          <AlertDialogDescription>
            Your session token is revoked straight away, so you'll need to log in again to manage
            shipments.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Stay signed in</AlertDialogCancel>
          <Button
            variant="brand"
            loading={pending}
            onClick={async () => {
              setPending(true)
              try {
                await logout()
              } finally {
                setPending(false)
                setOpen(false)
              }
            }}
          >
            {pending ? "Logging out…" : "Log out"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
