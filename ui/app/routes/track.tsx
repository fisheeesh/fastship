import { redirect, useNavigate, useParams } from "react-router"

import { StatusBadge } from "~/components/app/primitives"
import { TrackNotFoundArt, TrackSearchArt } from "~/components/brand/illustrations"
import { TrackingIdForm } from "~/components/app/tracking-id-form"
import { Timeline } from "~/components/app/timeline"
import { Blob } from "~/components/marketing/blob"
import { SiteFooter } from "~/components/marketing/site-footer"
import { SiteHeader } from "~/components/marketing/site-header"
import { useShipmentByTracking } from "~/lib/queries"
import { cn, formatDate, shortId, STATUS_META, STATUS_ORDER, statusOf } from "~/lib/utils"
import { ShipmentStatus } from "~/lib/client"
import { toTrackingRef } from "~/lib/validation"

import type { Route } from "./+types/track"

export function meta() {
  return [{ title: "Track a package ~ FastShip" }]
}

export function loader({ params }: Route.LoaderArgs) {
  const ref = params.id ? toTrackingRef(params.id) : null
  if (ref?.uuid) throw redirect(`/track/${ref.code}`)
  return null
}

const PROGRESS = STATUS_ORDER.filter((status) => status !== ShipmentStatus.Cancelled)

function Progress({ status }: { status: ShipmentStatus }) {
  const reached = status === ShipmentStatus.Cancelled ? 0 : PROGRESS.indexOf(status)

  return (
    <ol className="grid grid-cols-4 gap-2">
      {PROGRESS.map((step, index) => (
        <li key={step} className="space-y-2">
          <div
            className={cn(
              "h-1.5 rounded-full",
              status === ShipmentStatus.Cancelled ? "bg-muted" : index <= reached ? "bg-navy" : "bg-muted",
            )}
          />
          <p className={cn("text-xs font-medium", index <= reached && status !== ShipmentStatus.Cancelled ? "text-foreground" : "text-muted-foreground")}>
            {STATUS_META[step].label}
          </p>
        </li>
      ))}
    </ol>
  )
}

function EmptyState({ art, title, body }: { art: React.ReactNode; title: string; body: string }) {
  return (
    <div className="flex flex-col items-center py-12 text-center md:py-20">
      {art}
      <h2 className="mt-6 text-xl font-bold">{title}</h2>
      <p className="mt-2 max-w-sm text-balance text-muted-foreground">{body}</p>
    </div>
  )
}

export default function TrackPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const ref = id ? toTrackingRef(id) : null
  const shipment = useShipmentByTracking(ref && !ref.uuid ? ref.code : null)
  const notFound = (
    <EmptyState
      art={<TrackNotFoundArt className="w-60" />}
      title="We couldn't find that package"
      body="Double-check the tracking ID in your email. New shipments show up as soon as they're created."
    />
  )

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <SiteHeader />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b bg-sky-50">
          <Blob className="-top-24 -right-24 h-[420px] w-[420px] text-sky-100" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 md:grid-cols-[1.2fr_1fr] md:px-8">
            <div>
              <h1 className="text-4xl leading-tight font-bold md:text-5xl">Track a package</h1>
              <p className="mt-4 max-w-md text-muted-foreground">
                Enter the tracking ID from your shipping email, like{" "}
                <span className="whitespace-nowrap">FS-CF8EA6FC</span>, to see where your parcel is right now.
              </p>
              <TrackingIdForm
                key={ref?.code ?? id ?? "empty"}
                defaultValue={ref?.code ?? id ?? ""}
                className="mt-8 max-w-xl"
                onFound={(found) => navigate(`/track/${found.code}`)}
              />
            </div>
            <img src="/illustrations/tracking.svg" alt="" className="mx-auto hidden w-full max-w-[340px] md:block" />
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-5 py-12 md:px-8">
          {!id ? (
            <EmptyState
              art={<TrackSearchArt className="w-60" />}
              title="Your parcel's journey shows up here"
              body="Enter the tracking ID from your shipping email and we'll show every step, from pickup to your front door."
            />
          ) : !ref || shipment.isError ? (
            notFound
          ) : shipment.isPending ? (
            <div className="h-80 animate-pulse rounded-xl border" />
          ) : !shipment.data ? (
            notFound
          ) : (
            <article className="rounded-xl border bg-card">
              <header className="flex flex-wrap items-start justify-between gap-4 border-b p-6">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Tracking ID</p>
                  <p className="mt-1 font-mono text-xl font-bold">{shortId(shipment.data.id)}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {shipment.data.content} · {shipment.data.weight} kg
                  </p>
                </div>
                <div className="text-right">
                  <StatusBadge status={statusOf(shipment.data)} />
                  <p className="mt-2 text-sm text-muted-foreground">
                    Estimated delivery{" "}
                    <span className="font-semibold text-ink">{formatDate(shipment.data.estimated_delivery)}</span>
                  </p>
                </div>
              </header>
              <div className="space-y-8 p-6">
                <Progress status={statusOf(shipment.data)} />
                <Timeline events={shipment.data.timeline} />
              </div>
            </article>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
