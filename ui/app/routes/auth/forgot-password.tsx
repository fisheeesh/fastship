import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { ArrowLeft } from "lucide-react"
import { useForm } from "react-hook-form"
import { Link } from "react-router"
import { z } from "zod"

import { Notice } from "~/components/auth/notice"
import { RoleToggle, useRole } from "~/components/auth/role-toggle"
import { Button } from "~/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "~/components/ui/form"
import { Input } from "~/components/ui/input"
import type { Role } from "~/contexts/auth-context"
import api, { getErrorMessage } from "~/lib/api"
import { emailField } from "~/lib/validation"

export function meta() {
  return [{ title: "Reset your password ~ FastShip" }]
}

const schema = z.object({ email: emailField })

export default function ForgotPasswordPage() {
  const [role, setRole] = useRole()
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  })

  const request = useMutation({
    mutationFn: ({ role, email }: { role: Role; email: string }) =>
      role === "seller"
        ? api.seller.forgotSellerPassword({ email })
        : api.partner.forgotPartnerPassword({ email }),
  })

  return (
    <div className="space-y-7">
      <Link
        to={`/login?role=${role}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to log in
      </Link>

      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Reset your password</h1>
        <p className="text-muted-foreground">
          Enter the email you signed up with and we'll send you a link to choose a new password.
        </p>
      </div>

      <RoleToggle
        role={role}
        onChange={(next) => {
          setRole(next)
          request.reset()
        }}
      />

      {request.isSuccess ? (
        <Notice tone="success">{request.data.data.detail} The link expires in 24 hours.</Notice>
      ) : (
        <Form {...form}>
          <form
            noValidate
            className="space-y-5"
            onSubmit={form.handleSubmit(({ email }) => request.mutate({ role, email }))}
          >
            {request.isError && <Notice tone="error">{getErrorMessage(request.error)}</Notice>}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel required>Email</FormLabel>
                  <FormControl>
                    <Input type="email" autoComplete="email" placeholder="you@company.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" size="lg" className="w-full" loading={request.isPending}>
              {request.isPending ? "Sending…" : "Send reset link"}
            </Button>
          </form>
        </Form>
      )}
    </div>
  )
}
