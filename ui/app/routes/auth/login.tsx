import { zodResolver } from "@hookform/resolvers/zod"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { Link, useNavigate, useSearchParams } from "react-router"
import { z } from "zod"

import { DEMO_ACCOUNTS, DemoAccounts } from "~/components/auth/demo-accounts"
import { Notice } from "~/components/auth/notice"
import { PasswordInput } from "~/components/auth/password-input"
import { RoleToggle, useRole } from "~/components/auth/role-toggle"
import { Button } from "~/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "~/components/ui/form"
import { Input } from "~/components/ui/input"
import { useAuth, type Role } from "~/contexts/auth-context"
import { getErrorMessage } from "~/lib/api"
import { emailField } from "~/lib/validation"

export function meta() {
  return [{ title: "Log in ~ FastShip" }]
}

const SHOW_DEMO = import.meta.env.VITE_SHOW_DEMO_ACCOUNTS !== "false"

const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Enter your password"),
})

type LoginValues = z.infer<typeof loginSchema>

export default function LoginPage() {
  const [role, setRole] = useRole()
  const [params] = useSearchParams()
  const { login } = useAuth()
  const navigate = useNavigate()
  const [demoPending, setDemoPending] = useState<Role | null>(null)

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })

  const verified = params.get("verified")
  const expired = params.get("expired")
  const submitting = form.formState.isSubmitting

  const goNext = () => {
    const next = params.get("next")
    const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard"
    navigate(safeNext, { replace: true })
  }

  const onSubmit = form.handleSubmit(async ({ email, password }) => {
    try {
      await login(role, email, password)
      goNext()
    } catch (err) {
      form.setError("root", { message: getErrorMessage(err) })
    }
  })

  const loginWithDemo = async (demoRole: Role) => {
    const demo = DEMO_ACCOUNTS[demoRole]
    form.clearErrors()
    setRole(demoRole)
    form.setValue("email", demo.email)
    form.setValue("password", demo.password)
    setDemoPending(demoRole)
    try {
      await login(demoRole, demo.email, demo.password)
      goNext()
    } catch (err) {
      form.setError("root", { message: getErrorMessage(err) })
      setDemoPending(null)
    }
  }

  return (
    <div className="space-y-7">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Welcome back</h1>
        <p className="text-muted-foreground">Log in to manage your shipments and deliveries.</p>
      </div>

      {verified === "success" && <Notice tone="success">Email verified. You can log in now.</Notice>}
      {verified === "failed" && (
        <Notice tone="error">That verification link is invalid or has expired. Sign up again to get a new one.</Notice>
      )}
      {expired && !verified && <Notice>Your session expired. Please log in again.</Notice>}

      <RoleToggle
        role={role}
        onChange={(next) => {
          setRole(next)
          form.clearErrors()
        }}
      />

      <Form {...form}>
        <form onSubmit={onSubmit} className="space-y-5" noValidate>
          {form.formState.errors.root && <Notice tone="error">{form.formState.errors.root.message}</Notice>}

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

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel required>Password</FormLabel>
                  <Link to={`/forgot-password?role=${role}`} className="text-sm font-medium text-navy hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <FormControl>
                  <PasswordInput autoComplete="current-password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" size="lg" className="w-full" loading={submitting} disabled={demoPending !== null}>
            {submitting ? "Logging in…" : `Log in as ${role === "seller" ? "seller" : "delivery partner"}`}
          </Button>
        </form>
      </Form>

      {SHOW_DEMO && <DemoAccounts onUse={(demoRole) => void loginWithDemo(demoRole)} pending={demoPending} />}

      <p className="text-center text-sm text-muted-foreground">
        New to FastShip?{" "}
        <Link to={`/signup?role=${role}`} className="font-semibold text-navy hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  )
}
