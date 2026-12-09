import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { MailCheck } from "lucide-react"
import { useForm } from "react-hook-form"
import { Link } from "react-router"
import { z } from "zod"

import { Notice } from "~/components/auth/notice"
import { PasswordInput } from "~/components/auth/password-input"
import { RoleToggle, useRole } from "~/components/auth/role-toggle"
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
import type { Role } from "~/contexts/auth-context"
import api, { getErrorMessage } from "~/lib/api"
import {
  capacityField,
  emailField,
  nameField,
  newPasswordField,
  zipCodesField,
  zipField,
} from "~/lib/validation"

export function meta() {
  return [{ title: "Create an account ~ FastShip" }]
}

const MAILPIT_URL = import.meta.env.VITE_MAILPIT_URL as string | undefined

const sellerSchema = z.object({
  name: nameField,
  email: emailField,
  password: newPasswordField,
  address: z.string().trim().min(1, "Enter your pickup address").max(120, "Keep it under 120 characters"),
  zip_code: zipField,
})

const partnerSchema = z.object({
  name: nameField,
  email: emailField,
  password: newPasswordField,
  zip_codes: zipCodesField,
  capacity: capacityField,
})

type SellerValues = z.infer<typeof sellerSchema>
type PartnerValues = z.infer<typeof partnerSchema>

type SignupRequest =
  | { role: "seller"; values: SellerValues }
  | { role: "partner"; values: PartnerValues }

function useSignup() {
  return useMutation({
    mutationFn: async (request: SignupRequest) => {
      if (request.role === "seller") {
        const { values } = request
        return api.seller.registerSeller({
          name: values.name,
          email: values.email,
          password: values.password,
          address: values.address,
          zip_code: Number(values.zip_code),
        })
      }
      const { values } = request
      return api.partner.registerDeliveryPartner({
        name: values.name,
        email: values.email,
        password: values.password,
        servicable_zip_codes: values.zip_codes,
        max_handling_capacity: Number(values.capacity),
      })
    },
  })
}

type Signup = ReturnType<typeof useSignup>

function AccountFields({ role }: { role: Role }) {
  return (
    <>
      <FormField
        name="name"
        render={({ field }) => (
          <FormItem>
            <FormLabel required>{role === "seller" ? "Business name" : "Name or company"}</FormLabel>
            <FormControl>
              <Input autoComplete="organization" maxLength={60} {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        name="email"
        render={({ field }) => (
          <FormItem>
            <FormLabel required>Work email</FormLabel>
            <FormControl>
              <Input type="email" autoComplete="email" placeholder="you@company.com" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        name="password"
        render={({ field }) => (
          <FormItem>
            <FormLabel required>Password</FormLabel>
            <FormControl>
              <PasswordInput autoComplete="new-password" placeholder="At least 8 characters" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  )
}

function SubmitButton({ pending }: { pending: boolean }) {
  return (
    <Button type="submit" size="lg" className="w-full" loading={pending}>
      {pending ? "Creating account…" : "Create account"}
    </Button>
  )
}

function SellerForm({ signup }: { signup: Signup }) {
  const form = useForm<SellerValues>({
    resolver: zodResolver(sellerSchema),
    defaultValues: { name: "", email: "", password: "", address: "", zip_code: "" },
  })

  return (
    <Form {...form}>
      <form
        noValidate
        className="space-y-5"
        onSubmit={form.handleSubmit((values) => signup.mutate({ role: "seller", values }))}
      >
        {signup.isError && <Notice tone="error">{getErrorMessage(signup.error)}</Notice>}
        <AccountFields role="seller" />
        <div className="grid gap-5 sm:grid-cols-[1fr_140px]">
          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>Pickup address</FormLabel>
                <FormControl>
                  <Input autoComplete="street-address" maxLength={120} {...field} />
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
                  <Input inputMode="numeric" autoComplete="postal-code" placeholder="10110" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <SubmitButton pending={signup.isPending} />
      </form>
    </Form>
  )
}

function PartnerForm({ signup }: { signup: Signup }) {
  const form = useForm<PartnerValues>({
    resolver: zodResolver(partnerSchema),
    defaultValues: { name: "", email: "", password: "", zip_codes: [], capacity: "20" },
  })

  return (
    <Form {...form}>
      <form
        noValidate
        className="space-y-5"
        onSubmit={form.handleSubmit((values) => signup.mutate({ role: "partner", values }))}
      >
        {signup.isError && <Notice tone="error">{getErrorMessage(signup.error)}</Notice>}
        <AccountFields role="partner" />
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
                <Input type="number" min={1} max={1000} inputMode="numeric" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <SubmitButton pending={signup.isPending} />
      </form>
    </Form>
  )
}

export default function SignupPage() {
  const [role, setRole] = useRole()
  const signup = useSignup()

  if (signup.isSuccess) {
    return (
      <div className="space-y-6 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-navy-50 text-navy">
          <MailCheck className="size-7" />
        </span>
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Check your inbox</h1>
          <p className="text-muted-foreground">
            We sent a verification link to{" "}
            <span className="font-semibold text-foreground">{signup.variables?.values.email}</span>. Open it to
            activate your account, then log in.
          </p>
        </div>
        {MAILPIT_URL && (
          <Notice className="text-left">
            Running locally? Emails land in Mailpit at{" "}
            <a href={MAILPIT_URL} target="_blank" rel="noreferrer" className="font-semibold underline">
              {MAILPIT_URL.replace(/^https?:\/\//, "")}
            </a>
            .
          </Notice>
        )}
        <Button asChild size="lg" className="w-full">
          <Link to={`/login?role=${signup.variables?.role ?? role}`}>Go to log in</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-7">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Create your account</h1>
        <p className="text-muted-foreground">
          {role === "seller"
            ? "Ship parcels and let FastShip find the delivery partner."
            : "Pick the zip codes you cover and start receiving shipments."}
        </p>
      </div>

      <RoleToggle
        role={role}
        onChange={(next) => {
          setRole(next)
          signup.reset()
        }}
      />

      {role === "seller" ? <SellerForm signup={signup} /> : <PartnerForm signup={signup} />}

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link to={`/login?role=${role}`} className="font-semibold text-navy hover:underline">
          Log in
        </Link>
      </p>
    </div>
  )
}
