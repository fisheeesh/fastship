import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Notice } from "~/components/auth/notice"
import { Button } from "~/components/ui/button"
import { DatePicker } from "~/components/ui/date-picker"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  RequiredMark,
} from "~/components/ui/form"
import { Input } from "~/components/ui/input"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "~/components/ui/input-otp"
import api, { getErrorMessage } from "~/lib/api"
import { ShipmentStatus, type ShipmentRead } from "~/lib/client"
import { useRefreshShipments } from "~/lib/queries"
import { cn, STATUS_META, statusOf } from "~/lib/utils"
import { optionalZipField } from "~/lib/validation"

const NEXT_STATUSES: Partial<Record<ShipmentStatus, ShipmentStatus[]>> = {
  [ShipmentStatus.Placed]: [ShipmentStatus.InTransit, ShipmentStatus.OutForDelivery],
  [ShipmentStatus.InTransit]: [ShipmentStatus.InTransit, ShipmentStatus.OutForDelivery],
  [ShipmentStatus.OutForDelivery]: [
    ShipmentStatus.InTransit,
    ShipmentStatus.OutForDelivery,
    ShipmentStatus.Delivered,
  ],
}

const schema = z
  .object({
    status: z.enum(ShipmentStatus, { error: "Pick the new status" }),
    code: z.string(),
    location: optionalZipField,
    eta: z.string(),
    description: z.string().trim().max(120, "Keep it under 120 characters"),
  })
  .superRefine((values, ctx) => {
    if (values.status === ShipmentStatus.Delivered && !/^\d{6}$/.test(values.code)) {
      ctx.addIssue({ code: "custom", path: ["code"], message: "Enter the customer's 6-digit code" })
    }
  })

type Values = z.infer<typeof schema>

function optionHint(option: ShipmentStatus, current: ShipmentStatus) {
  switch (option) {
    case ShipmentStatus.InTransit:
      return current === ShipmentStatus.OutForDelivery ? "Back to a hub" : "Scanned at a hub"
    case ShipmentStatus.OutForDelivery:
      return current === ShipmentStatus.OutForDelivery ? "Send a new code" : "Customer gets a code"
    case ShipmentStatus.Delivered:
      return "Needs the customer's code"
    default:
      return ""
  }
}

function blank(status?: ShipmentStatus): Values {
  return { status: status as ShipmentStatus, code: "", location: "", eta: "", description: "" }
}

export function UpdateShipmentForm({ shipment }: { shipment: ShipmentRead }) {
  const current = statusOf(shipment)
  const options = NEXT_STATUSES[current] ?? []
  const refresh = useRefreshShipments()

  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: blank(options[0]) })
  const status = form.watch("status")

  const update = useMutation({
    mutationFn: async (values: Values) =>
      (
        await api.shipment.updateShipment(
          { id: shipment.id },
          {
            status: values.status,
            location: values.location ? Number(values.location) : null,
            description: values.description || null,
            estimated_delivery: values.eta ? new Date(`${values.eta}T18:00:00`).toISOString() : null,
            verification_code: values.status === ShipmentStatus.Delivered ? values.code : null,
          },
        )
      ).data,
    onSuccess: async (updated) => {
      await refresh(shipment.id)
      toast.success(`Marked as ${STATUS_META[updated.status ?? current].label.toLowerCase()}`)
      form.reset(blank(NEXT_STATUSES[updated.status ?? current]?.[0]))
    },
  })

  if (options.length === 0) {
    return (
      <Notice tone={current === ShipmentStatus.Delivered ? "success" : "info"}>
        {current === ShipmentStatus.Delivered
          ? "This shipment is delivered. There's nothing left to update."
          : "The seller cancelled this shipment, so it can no longer be updated."}
      </Notice>
    )
  }

  return (
    <Form {...form}>
      <form noValidate className="flex flex-1 flex-col space-y-5" onSubmit={form.handleSubmit((values) => update.mutate(values))}>
        {update.isError && <Notice tone="error">{getErrorMessage(update.error)}</Notice>}

        <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <fieldset className="space-y-2">
                <legend className="mb-2 flex items-center gap-1 text-sm font-medium">
                  New status <RequiredMark />
                </legend>
                <div className="grid gap-2" role="radiogroup">
                  {options.map((option) => {
                    const selected = field.value === option
                    return (
                      <label
                        key={option}
                        className={cn(
                          "flex min-h-11 cursor-pointer items-center gap-3 rounded-md border px-3 py-2.5 transition-colors",
                          selected ? "border-navy bg-navy-50" : "hover:bg-muted/60",
                        )}
                      >
                        <input
                          type="radio"
                          name={field.name}
                          value={option}
                          checked={selected}
                          onChange={() => field.onChange(option)}
                          className="size-4 accent-[var(--navy)]"
                        />
                        <span className="flex-1 text-sm font-semibold">{STATUS_META[option].label}</span>
                        <span className="text-xs text-muted-foreground">{optionHint(option, current)}</span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>
              <FormMessage />
            </FormItem>
          )}
        />

        {status === ShipmentStatus.Delivered && (
          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>Customer's delivery code</FormLabel>
                <FormControl>
                  <InputOTP maxLength={6} inputMode="numeric" pattern="^[0-9]*$" {...field}>
                    <InputOTPGroup>
                      {Array.from({ length: 6 }).map((_, index) => (
                        <InputOTPSlot key={index} index={index} />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                </FormControl>
                <FormDescription>
                  The customer received it by SMS or email when the parcel went out for delivery.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Scanned at (zip)</FormLabel>
                <FormControl>
                  <Input inputMode="numeric" placeholder={String(shipment.destination)} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="eta"
            render={({ field }) => (
              <FormItem>
                <FormLabel>New ETA</FormLabel>
                <FormControl>
                  <DatePicker value={field.value} onChange={field.onChange} onBlur={field.onBlur} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Note</FormLabel>
              <FormControl>
                <Input maxLength={120} placeholder="e.g. Left with the building reception" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" size="lg" className="mt-auto w-full" loading={update.isPending} disabled={!status}>
          {update.isPending
            ? "Saving…"
            : status
              ? `Mark as ${STATUS_META[status].label.toLowerCase()}`
              : "Update"}
        </Button>
      </form>
    </Form>
  )
}
