import { Panel } from "~/components/app/primitives"
import { cn } from "~/lib/utils"

const NEXT_STEPS = [
  "A delivery partner who covers the zip code is assigned automatically.",
  "Your customer gets a tracking link by email.",
  "Out for delivery, they receive a code to give the rider.",
]

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  const empty = !value
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className={cn("min-w-0 truncate text-right font-medium", mono && "font-mono", empty && "font-normal text-muted-foreground/60")}>
        {value || "—"}
      </dd>
    </div>
  )
}

export function ShipmentSummary({
  content,
  weight,
  destination,
  email,
  phone,
}: {
  content: string
  weight: string
  destination: string
  email: string
  phone: string
}) {
  const trimmed = {
    content: content.trim(),
    weight: weight.trim(),
    destination: destination.trim(),
    email: email.trim(),
    phone: phone.trim(),
  }

  return (
    <Panel title="Summary" description="Check the details before you ship.">
      <dl className="divide-y text-sm">
        <Row label="Contents" value={trimmed.content} />
        <Row label="Weight" value={trimmed.weight ? `${trimmed.weight} kg` : ""} />
        <Row label="Destination" value={trimmed.destination} mono />
        <Row label="Customer" value={trimmed.email} />
        <Row label="Code sent by" value={trimmed.phone ? `SMS, ${trimmed.phone}` : "Email"} />
      </dl>

      <div className="mt-5 rounded-lg bg-canvas p-4">
        <p className="text-sm font-semibold">What happens next</p>
        <ol className="mt-3 space-y-2 text-sm text-muted-foreground">
          {NEXT_STEPS.map((step, index) => (
            <li key={step} className="flex gap-2.5">
              <span className="font-semibold text-navy tabular-nums">{index + 1}.</span>
              {step}
            </li>
          ))}
        </ol>
      </div>
    </Panel>
  )
}
