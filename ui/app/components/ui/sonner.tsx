import { CircleAlert, CircleCheck, Info, LoaderCircle, TriangleAlert, X } from "lucide-react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

import { useTheme } from "~/contexts/theme-context"
import { cn } from "~/lib/utils"

function ToastIcon({ tone, children }: { tone: string; children: React.ReactNode }) {
  return <span className={cn("grid size-9 place-items-center rounded-lg [&_svg]:size-[18px]", tone)}>{children}</span>
}

export function Toaster(props: ToasterProps) {
  const { theme } = useTheme()

  return (
    <Sonner
      theme={theme}
      position="bottom-right"
      gap={10}
      offset={24}
      mobileOffset={16}
      icons={{
        success: (
          <ToastIcon tone="bg-status-delivered text-status-delivered-fg">
            <CircleCheck />
          </ToastIcon>
        ),
        error: (
          <ToastIcon tone="bg-status-cancelled text-status-cancelled-fg">
            <CircleAlert />
          </ToastIcon>
        ),
        warning: (
          <ToastIcon tone="bg-status-transit text-status-transit-fg">
            <TriangleAlert />
          </ToastIcon>
        ),
        info: (
          <ToastIcon tone="bg-status-out text-status-out-fg">
            <Info />
          </ToastIcon>
        ),
        loading: (
          <ToastIcon tone="bg-status-placed text-status-placed-fg">
            <LoaderCircle className="animate-spin" />
          </ToastIcon>
        ),
        close: <X className="size-3.5" />,
      }}
      toastOptions={{
        unstyled: true,
        closeButton: true,
        classNames: {
          toast:
            "group/toast flex w-full items-start gap-3 rounded-xl border bg-card p-3.5 pr-10 font-sans text-foreground sm:w-[360px]",
          icon: "shrink-0",
          content: "flex min-w-0 flex-1 flex-col gap-0.5 pt-2",
          title: "text-sm leading-5 font-semibold",
          description: "text-[13px] leading-5 text-muted-foreground",
          closeButton:
            "absolute top-3 right-3 grid size-6 place-items-center rounded-md text-muted-foreground opacity-0 transition-opacity group-hover/toast:opacity-100 hover:bg-muted hover:text-foreground focus-visible:opacity-100",
          actionButton: "ml-auto h-8 shrink-0 self-center rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground",
          cancelButton: "ml-auto h-8 shrink-0 self-center rounded-md bg-muted px-3 text-xs font-semibold",
        },
      }}
      {...props}
    />
  )
}
