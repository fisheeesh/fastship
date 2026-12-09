import { zodResolver } from "@hookform/resolvers/zod"
import { Search } from "lucide-react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { Button } from "~/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "~/components/ui/form"
import { Input } from "~/components/ui/input"
import { cn } from "~/lib/utils"
import { toTrackingRef, trackingIdField, type TrackingRef } from "~/lib/validation"

const schema = z.object({ tracking: trackingIdField })

export function TrackingIdForm({
  defaultValue = "",
  label,
  placeholder = "e.g. FS-CF8EA6FC",
  submitLabel = "Track",
  onFound,
  className,
}: {
  defaultValue?: string
  label?: string
  placeholder?: string
  submitLabel?: string
  onFound: (ref: TrackingRef) => void
  className?: string
}) {
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { tracking: defaultValue },
  })

  return (
    <Form {...form}>
      <form
        noValidate
        className={className}
        onSubmit={form.handleSubmit(({ tracking }) => {
          const ref = toTrackingRef(tracking)
          if (ref) onFound(ref)
        })}
      >
        <FormField
          control={form.control}
          name="tracking"
          render={({ field }) => (
            <FormItem>
              {label ? <FormLabel required>{label}</FormLabel> : null}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <FormControl>
                    <Input
                      placeholder={placeholder}
                      aria-label={label ? undefined : "Tracking number"}
                      className={cn("pl-9")}
                      {...field}
                    />
                  </FormControl>
                </div>
                <Button type="submit" size="lg">
                  {submitLabel}
                </Button>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
      </form>
    </Form>
  )
}
