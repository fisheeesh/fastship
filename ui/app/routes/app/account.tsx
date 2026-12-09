import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { LogOut } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { LogoutDialog } from "~/components/app/logout-dialog"
import { PageHeader, Panel } from "~/components/app/primitives"
import { Notice } from "~/components/auth/notice"
import { ZipCodesInput } from "~/components/auth/zip-codes-input"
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
import { Label } from "~/components/ui/label"
import { useSession } from "~/contexts/auth-context"
import api, { getErrorMessage } from "~/lib/api"
import type { DeliveryPartnerRead, SellerRead } from "~/lib/client"
import { queryKeys, useProfile } from "~/lib/queries"
import { capacityField, nameField, zipCodesField, zipField } from "~/lib/validation"

export function meta() {
  return [{ title: "Account ~ FastShip" }]
}

const sellerSchema = z.object({
  name: nameField,
  address: z.string().trim().min(1, "Enter your pickup address").max(120, "Keep it under 120 characters"),
  zip_code: zipField,
})

const partnerSchema = z.object({
  name: nameField,
  zip_codes: zipCodesField,
  capacity: capacityField,
})

function useSaveProfile() {
  const session = useSession()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (
      body:
        | { role: "seller"; data: Parameters<typeof api.seller.updateSellerProfile>[0] }
        | { role: "partner"; data: Parameters<typeof api.partner.updatePartnerProfile>[0] },
    ) => (body.role === "seller" ? api.seller.updateSellerProfile(body.data) : api.partner.updatePartnerProfile(body.data)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.profile(session.role) })
      toast.success("Profile saved")
    },
  })
}

function EmailField({ email }: { email: string }) {
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor="account-email">Email</Label>
      <Input id="account-email" value={email} disabled readOnly />
      <p className="text-xs text-muted-foreground">Contact support to change your email.</p>
    </div>
  )
}

function SaveButton({ pending, disabled }: { pending: boolean; disabled?: boolean }) {
  return (
    <div className="border-t pt-5">
      <Button type="submit" size="lg" loading={pending} disabled={disabled}>
        {pending ? "Saving…" : "Save changes"}
      </Button>
    </div>
  )
}

function SellerProfileForm({ profile }: { profile: SellerRead }) {
  const save = useSaveProfile()
  const form = useForm<z.infer<typeof sellerSchema>>({
    resolver: zodResolver(sellerSchema),
    defaultValues: { name: profile.name, address: profile.address, zip_code: String(profile.zip_code) },
  })

  return (
    <Form {...form}>
      <form
        noValidate
        className="space-y-5"
        onSubmit={form.handleSubmit((values) =>
          save.mutate({
            role: "seller",
            data: { name: values.name, address: values.address, zip_code: Number(values.zip_code) },
          }),
        )}
      >
        {save.isError && <Notice tone="error">{getErrorMessage(save.error)}</Notice>}
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>Business name</FormLabel>
                <FormControl>
                  <Input maxLength={60} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <EmailField email={profile.email} />
        </div>
        <div className="grid gap-5 sm:grid-cols-[1fr_160px]">
          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>Pickup address</FormLabel>
                <FormControl>
                  <Input maxLength={120} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="zip_code"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>Zip code</FormLabel>
                <FormControl>
                  <Input inputMode="numeric" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <SaveButton pending={save.isPending} />
      </form>
    </Form>
  )
}

function PartnerProfileForm({ profile }: { profile: DeliveryPartnerRead }) {
  const save = useSaveProfile()
  const form = useForm<z.infer<typeof partnerSchema>>({
    resolver: zodResolver(partnerSchema),
    defaultValues: {
      name: profile.name,
      zip_codes: profile.servicable_zip_codes,
      capacity: String(profile.max_handling_capacity),
    },
  })

  return (
    <Form {...form}>
      <form
        noValidate
        className="space-y-5"
        onSubmit={form.handleSubmit((values) =>
          save.mutate({
            role: "partner",
            data: {
              name: values.name,
              servicable_zip_codes: values.zip_codes,
              max_handling_capacity: Number(values.capacity),
            },
          }),
        )}
      >
        {save.isError && <Notice tone="error">{getErrorMessage(save.error)}</Notice>}
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>Name or company</FormLabel>
                <FormControl>
                  <Input maxLength={60} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <EmailField email={profile.email} />
        </div>
        <FormField
          control={form.control}
          name="zip_codes"
          render={({ field }) => (
            <FormItem>
              <FormLabel required>Zip codes you deliver to</FormLabel>
              <FormControl>
                <ZipCodesInput value={field.value} onChange={field.onChange} onBlur={field.onBlur} />
              </FormControl>
              <FormDescription>Press Enter or comma after each zip code.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="capacity"
          render={({ field }) => (
            <FormItem>
              <FormLabel required>Parcels you can carry at once</FormLabel>
              <FormControl>
                <Input type="number" min={1} max={1000} inputMode="numeric" className="sm:max-w-[200px]" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <SaveButton pending={save.isPending} />
      </form>
    </Form>
  )
}

export default function AccountPage() {
  const session = useSession()
  const profile = useProfile(session.role)
  const data = profile.data

  return (
    <>
      <PageHeader title="Account" description="Your profile and delivery settings." />

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
        <Panel
          title="Profile"
          description={
            session.role === "seller"
              ? "Used as the pickup address for new shipments."
              : "Shipments are matched to you by these zip codes."
          }
        >
          {!data ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="h-11 animate-pulse rounded-md bg-muted" />
              ))}
            </div>
          ) : "address" in data ? (
            <SellerProfileForm profile={data} />
          ) : (
            <PartnerProfileForm profile={data} />
          )}
        </Panel>

        <Panel title="Session">
          <p className="text-sm text-muted-foreground">
            Signed in as a {session.role === "seller" ? "seller" : "delivery partner"}. Sessions last 30
            minutes, and logging out revokes this session's token right away.
          </p>
          <LogoutDialog>
            <Button variant="outline" className="mt-5 w-full">
              <LogOut /> Log out
            </Button>
          </LogoutDialog>
        </Panel>
      </div>
    </>
  )
}
