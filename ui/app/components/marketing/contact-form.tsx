import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { Send } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "~/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "~/components/ui/form"
import { Input } from "~/components/ui/input"
import { Textarea } from "~/components/ui/textarea"
import api, { getErrorMessage } from "~/lib/api"
import { emailField, phoneField } from "~/lib/validation"

const schema = z.object({
  first_name: z.string().trim().min(1, "Enter your first name").max(60, "Keep it under 60 characters"),
  last_name: z.string().trim().max(60, "Keep it under 60 characters"),
  email: emailField,
  phone: phoneField,
  message: z
    .string()
    .trim()
    .min(10, "Tell us a little more (10 characters or more)")
    .max(2000, "Keep it under 2000 characters"),
})

type Values = z.infer<typeof schema>

const EMPTY: Values = { first_name: "", last_name: "", email: "", phone: "", message: "" }

export function ContactForm() {
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: EMPTY })

  const contact = useMutation({
    mutationFn: (body: Values) => api.contact.sendContactMessage(body),
    onSuccess: ({ data }) => {
      toast.success(data.detail)
      form.reset(EMPTY)
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit((values) => contact.mutate(values))}
        className="mx-auto mt-12 max-w-4xl rounded-2xl border bg-card px-6 py-10 md:px-16 md:py-14"
      >
        <div className="grid gap-6 md:grid-cols-2">
          <FormField
            control={form.control}
            name="first_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>First name</FormLabel>
                <FormControl>
                  <Input autoComplete="given-name" placeholder="Ada" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="last_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last name</FormLabel>
                <FormControl>
                  <Input autoComplete="family-name" placeholder="Lovelace" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>Your email</FormLabel>
                <FormControl>
                  <Input type="email" autoComplete="email" placeholder="you@company.com" {...field} />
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
                <FormLabel>Phone number</FormLabel>
                <FormControl>
                  <Input type="tel" autoComplete="tel" placeholder="081 234 5678" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel required>Comments</FormLabel>
                <FormControl>
                  <Textarea rows={6} placeholder="How can we help?" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <Button type="submit" size="lg" className="mt-8" loading={contact.isPending}>
          {contact.isPending ? "Sending…" : "Send message"}
          {!contact.isPending && <Send data-icon="inline-end" />}
        </Button>
      </form>
    </Form>
  )
}
