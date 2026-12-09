import { useMutation } from "@tanstack/react-query"
import { ArrowLeft, Copy, ExternalLink, PackageX, Printer } from "lucide-react"
import { useState } from "react"
import QRCode from "react-qr-code"
import { Link, useParams } from "react-router"
import { toast } from "sonner"

import { Notice } from "~/components/auth/notice"
import { CopyButton } from "~/components/app/copy-button"
import { EmptyState, Panel, StatusBadge } from "~/components/app/primitives"
import { Timeline } from "~/components/app/timeline"
import { UpdateShipmentForm } from "~/components/app/update-shipment-form"
import { Button } from "~/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog"
import { useSession } from "~/contexts/auth-context"
import api, { getErrorMessage } from "~/lib/api"
import { ShipmentStatus, type ShipmentRead } from "~/lib/client"
import { useRefreshShipments, useShipment } from "~/lib/queries"
import { formatDate, formatDateTime, shortId, statusOf } from "~/lib/utils"

export function meta() {
  return [{ title: "Shipment ~ FastShip" }]
}

function trackingUrl(id: string) {
  const path = `/track/${shortId(id)}`
  return typeof window === "undefined" ? path : `${window.location.origin}${path}`
}

function CancelShipmentButton({ shipment }: { shipment: ShipmentRead }) {
  const [open, setOpen] = useState(false)
  const refresh = useRefreshShipments()
  const cancel = useMutation({
    mutationFn: () => api.shipment.cancelShipment({ id: shipment.id }),
    onSuccess: async () => {
      await refresh(shipment.id)
      setOpen(false)
      toast.success("Shipment cancelled", { description: "The customer has been emailed." })
    },
  })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <PackageX /> Cancel shipment
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancel this shipment?</DialogTitle>
          <DialogDescription>
            {shipment.content} to zip {shipment.destination} will be stopped and the customer will
            get an email. This can't be undone.
          </DialogDescription>
        </DialogHeader>
        {cancel.isError && <Notice tone="error">{getErrorMessage(cancel.error)}</Notice>}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Keep shipment</Button>
          </DialogClose>
          <Button variant="brand" disabled={cancel.isPending} onClick={() => cancel.mutate()}>
            {cancel.isPending ? "Cancelling…" : "Yes, cancel it"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)
}

function QrLabel({ shipment }: { shipment: ShipmentRead }) {
  const printLabel = () => {
    const svg = document.getElementById(`qr-${shipment.id}`)?.outerHTML ?? ""
    const win = window.open("", "_blank", "width=420,height=560")
    if (!win) return
    win.document.write(`<!doctype html><title>${shortId(shipment.id)}</title>
      <body style="font-family:system-ui;text-align:center;padding:32px">
        <div style="font-weight:800;font-size:20px;color:#1f4e8c">FastShip</div>
        <div style="margin:16px auto;width:220px">${svg}</div>
        <div style="font-family:monospace;font-size:18px;font-weight:700">${shortId(shipment.id)}</div>
        <div style="margin-top:6px;color:#555">${escapeHtml(shipment.content)} · ${shipment.weight} kg · zip ${shipment.destination}</div>
      </body>`)
    win.document.close()
    win.focus()
    win.print()
  }

  return (
    <Panel title="Parcel label" description="Partners scan this to open the shipment">
      <div className="flex flex-col items-center gap-4">
        <div className="rounded-lg border bg-white p-4">
          <QRCode id={`qr-${shipment.id}`} value={shipment.id} size={168} fgColor="#17181c" />
        </div>
        <p className="font-mono text-lg font-bold tracking-wide">{shortId(shipment.id)}</p>
        <div className="grid w-full grid-cols-2 gap-2">
          <Button
            variant="outline"
            onClick={async () => {
              await navigator.clipboard.writeText(trackingUrl(shipment.id))
              toast.success("Tracking link copied")
            }}
          >
            <Copy /> Copy link
          </Button>
          <Button variant="outline" onClick={printLabel}>
            <Printer /> Print
          </Button>
        </div>
      </div>
    </Panel>
  )
}

export default function ShipmentDetailPage() {
  const { id } = useParams()
  const session = useSession()
  const { data: shipment, isPending, isError } = useShipment(id)

  if (isPending) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 animate-pulse rounded bg-muted" />
        <div className="h-72 animate-pulse rounded-xl border bg-card" />
      </div>
    )
  }

  if (isError || !shipment) {
    return (
      <Panel>
        <EmptyState
          icon={PackageX}
          title="Shipment not found"
          body="The tracking ID may be wrong, or the shipment was deleted."
          action={
            <Button asChild variant="outline">
              <Link to="/shipments">Back to shipments</Link>
            </Button>
          }
        />
      </Panel>
    )
  }

  const status = statusOf(shipment)
  const canCancel =
    session.role === "seller" && status !== ShipmentStatus.Delivered && status !== ShipmentStatus.Cancelled

  const details = [
    { label: "Contents", value: shipment.content },
    { label: "Weight", value: `${shipment.weight} kg` },
    { label: "Destination", value: `Zip ${shipment.destination}` },
    { label: "Created", value: formatDateTime(shipment.created_at) },
    { label: "Estimated delivery", value: formatDate(shipment.estimated_delivery) },
    { label: "Tracking ID", value: <span className="font-mono">{shortId(shipment.id)}</span> },
  ]

  return (
    <>
      <div className="space-y-4">
        <Link to="/shipments" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-ink">
          <ArrowLeft className="size-4" /> Shipments
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1">
                <h1 className="font-mono text-[1.6rem] leading-tight font-bold">{shortId(shipment.id)}</h1>
                <CopyButton
                  value={shortId(shipment.id)}
                  label="Copy tracking ID"
                  copiedMessage={`${shortId(shipment.id)} copied`}
                />
              </div>
              <StatusBadge status={status} />
            </div>
            <p className="text-muted-foreground">
              {shipment.content} · {shipment.weight} kg to zip {shipment.destination}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link to={`/track/${shortId(shipment.id)}`} target="_blank">
                <ExternalLink /> Public tracking page
              </Link>
            </Button>
            {canCancel && <CancelShipmentButton shipment={shipment} />}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Panel title="Details">
            <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
              {details.map((item) => (
                <div key={item.label}>
                  <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{item.label}</dt>
                  <dd className="mt-1 font-medium">{item.value}</dd>
                </div>
              ))}
            </dl>
            {shipment.tags.length > 0 && (
              <div className="mt-6 border-t pt-5">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Handling</p>
                <ul className="mt-2 space-y-2">
                  {shipment.tags.map((tag) => (
                    <li key={tag.name} className="flex flex-wrap items-baseline gap-2 text-sm">
                      <span className="rounded bg-muted px-2 py-0.5 text-xs font-semibold capitalize">
                        {tag.name.replaceAll("_", " ")}
                      </span>
                      <span className="text-muted-foreground">{tag.instruction}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Panel>

          <Panel title="Timeline" description="Every scan and status change, newest first">
            <Timeline events={shipment.timeline} />
          </Panel>
        </div>

        <div className="space-y-6">
          {session.role === "partner" && (
            <Panel title="Update status">
              <UpdateShipmentForm shipment={shipment} />
            </Panel>
          )}
          <QrLabel shipment={shipment} />
        </div>
      </div>
    </>
  )
}
