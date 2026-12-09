import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { useForm, useWatch } from "react-hook-form"
import { Navigate, useNavigate } from "react-router"
import { toast } from "sonner"
import { z } from "zod"

import { PageHeader, Panel } from "~/components/app/primitives"
import { ShipmentSummary } from "~/components/app/shipment-summary"
import { Notice } from "~/components/auth/notice"
import { Button } from "~/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "~/components/ui/form"
import { Input } from "~/components/ui/input"
import { useSession } from "~/contexts/auth-context"
import api, { getErrorMessage } from "~/lib/api"
import type { ShipmentCreate } from "~/lib/client"
import { useRefreshShipments } from "~/lib/queries"
import { shortId } from "~/lib/utils"
import { emailField, phoneField, zipField } from "~/lib/validation"

export function meta() {
  return [{ title: "New shipment ~ FastShip" }]
}

const schema = z.object({
  content: z.string().trim().min(1, "Describe what's in the box").max(30, "Up to 30 characters"),
  weight: z
    .string()
    .trim()
    .min(1, "Enter the weight")
    .refine((value) => Number.isFinite(Number(value)) && Number(value) >= 1 && Number(value) <= 25, "Between 1 and 25 kg"),
  destination: zipField,
  email: emailField,
  phone: phoneField,
})

type Values = z.infer<typeof schema>

export default function NewShipmentPage() {
  const session = useSession()
  const navigate = useNavigate()
  const refresh = useRefreshShipments()

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { content: "", weight: "", destination: "", email: "", phone: "" },
  })
  const [content, weight, destination, email, phone] = useWatch({
    control: form.control,
    name: ["content", "weight", "destination", "email", "phone"],
  })

  const create = useMutation({
    mutationFn: async (body: ShipmentCreate) => (await api.shipment.createShipment(body)).data,
    onSuccess: async (shipment) => {
      await refresh()
      toast.success(`Shipment ${shortId(shipment.id)} created`, {
        description: shipment.timeline[0]?.description ?? "A delivery partner was assigned.",
      })
      navigate(`/shipments/${shipment.id}`)
    },
  })

  if (session.role !== "seller") return <Navigate to="/dashboard" replace />

  const onSubmit = form.handleSubmit((values) =>
    create.mutate({
      content: values.content,
      weight: Number(values.weight),
      destination: Number(values.destination),
      client_contact_email: values.email,
      client_contact_phone: values.phone || null,
    }),
  )

  return (
    <>
      <PageHeader title="New shipment" description="Tell us what you're sending and where it's going." />

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <Panel title="Shipment details">
          <Form {...form}>
            <form noValidate className="space-y-6" onSubmit={onSubmit}>
              {create.isError && <Notice tone="error">{getErrorMessage(create.error)}</Notice>}

              <div className="grid gap-6 sm:grid-cols-[1fr_160px]">
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel required>Contents</FormLabel>
                      <FormControl>
                        <Input maxLength={30} placeholder="What's in the box?" {...field} />
                      </FormControl>
                      <FormDescription>Up to 30 characters, e.g. Ceramic mugs (x4).</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="weight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel required>Weight (kg)</FormLabel>
                      <FormControl>
                        <Input type="number" min={1} max={25} step={0.1} inputMode="decimal" placeholder="2.5" {...field} />
                      </FormControl>
                      <FormDescription>1 to 25 kg.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="destination"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel required>Destination zip code</FormLabel>
                    <FormControl>
                      <Input inputMode="numeric" placeholder="10330" {...field} />
                    </FormControl>
                    <FormDescription>We match it against the zip codes delivery partners cover.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="border-t pt-6">
                <h3 className="text-sm font-bold">Customer</h3>
                <p className="mt-0.5 text-sm text-muted-foreground">Used only for delivery updates.</p>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel required>Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="customer@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone</FormLabel>
                      <FormControl>
                        <Input type="tel" maxLength={20} placeholder="0812345678" {...field} />
                      </FormControl>
                      <FormDescription>Optional. Gets the delivery code by SMS.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex flex-wrap gap-3 border-t pt-6">
                <Button type="submit" size="lg" loading={create.isPending}>
                  {create.isPending ? "Creating…" : "Create shipment"}
                </Button>
                <Button type="button" size="lg" variant="outline" onClick={() => navigate(-1)}>
                  Cancel
                </Button>
              </div>
            </form>
          </Form>
        </Panel>

        <div className="lg:sticky lg:top-10">
          <ShipmentSummary content={content} weight={weight} destination={destination} email={email} phone={phone} />
        </div>
      </div>
    </>
  )
}
