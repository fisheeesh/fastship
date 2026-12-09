import { Camera, CameraOff, PackageSearch, ScanQrCode } from "lucide-react"
import { lazy, Suspense, useState } from "react"
import { Link, Navigate, useSearchParams } from "react-router"

import { Notice } from "~/components/auth/notice"
import { EmptyState, PageHeader, Panel, StatusBadge } from "~/components/app/primitives"
import { TrackingIdForm } from "~/components/app/tracking-id-form"
import { UpdateShipmentForm } from "~/components/app/update-shipment-form"
import { Button } from "~/components/ui/button"
import { useSession } from "~/contexts/auth-context"
import api from "~/lib/api"
import { useShipment } from "~/lib/queries"
import { formatDate, shortId, statusOf } from "~/lib/utils"
import { toTrackingRef, type TrackingRef } from "~/lib/validation"

export function meta() {
  return [{ title: "Scan & update ~ FastShip" }]
}

const Scanner = lazy(() =>
  import("@yudiel/react-qr-scanner").then((module) => ({ default: module.Scanner })),
)

export default function ScanPage() {
  const session = useSession()
  const [params, setParams] = useSearchParams()
  const [cameraOn, setCameraOn] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [lookupError, setLookupError] = useState<string | null>(null)

  const id = params.get("id")
  const shipment = useShipment(id)

  if (session.role !== "partner") return <Navigate to="/dashboard" replace />

  const openRef = async (ref: TrackingRef) => {
    setCameraOn(false)
    setLookupError(null)
    if (ref.uuid) {
      setParams({ id: ref.uuid }, { replace: true })
      return
    }
    try {
      const { data } = await api.shipment.getShipmentByTrackingId(ref.code)
      setParams({ id: data.id }, { replace: true })
    } catch {
      setLookupError(`We couldn't find a parcel with the tracking ID ${ref.code}.`)
    }
  }

  const openScanned = (value: string) => {
    const ref = toTrackingRef(value)
    if (!ref) {
      setCameraError("That QR code isn't a FastShip parcel label.")
      return
    }
    void openRef(ref)
  }

  return (
    <>
      <PageHeader
        title="Scan & update"
        description="Scan a parcel's QR label, or type its tracking ID, then record what happened."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Panel title="Find a parcel">
          <div className="space-y-5">
            <div className="overflow-hidden rounded-lg border bg-canvas">
              {cameraOn ? (
                <Suspense fallback={<div className="aspect-square animate-pulse bg-muted" />}>
                  <div className="aspect-square">
                    <Scanner
                      formats={["qr_code"]}
                      sound={false}
                      onScan={(codes) => codes[0]?.rawValue && openScanned(codes[0].rawValue)}
                      onError={(error) => {
                        setCameraOn(false)
                        setCameraError(
                          (error as { message?: string })?.message ??
                            "The camera could not be started. Check the browser permission.",
                        )
                      }}
                    />
                  </div>
                </Suspense>
              ) : (
                <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 px-6 text-center">
                  <span className="flex size-12 items-center justify-center rounded-full bg-card text-navy ring-1 ring-border">
                    <ScanQrCode className="size-6" />
                  </span>
                  <p className="text-sm text-muted-foreground">
                    Point the camera at the QR code printed on the parcel label.
                  </p>
                </div>
              )}
            </div>

            {cameraError && <Notice tone="error">{cameraError}</Notice>}

            <Button
              type="button"
              variant={cameraOn ? "outline" : "default"}
              size="lg"
              className="w-full"
              onClick={() => {
                setCameraError(null)
                setCameraOn((value) => !value)
              }}
            >
              {cameraOn ? <CameraOff /> : <Camera />}
              {cameraOn ? "Stop camera" : "Start camera"}
            </Button>

            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" /> or enter it by hand <span className="h-px flex-1 bg-border" />
            </div>

            <TrackingIdForm
              label="Tracking ID or link"
              placeholder="e.g. FS-CF8EA6FC"
              submitLabel="Open"
              onFound={(ref) => void openRef(ref)}
            />
            {lookupError && <Notice tone="error">{lookupError}</Notice>}
          </div>
        </Panel>

        {!id ? (
          <Panel bodyClassName="flex items-center justify-center">
            <EmptyState
              icon={PackageSearch}
              title="No parcel selected"
              body="Scan a label or paste a tracking ID to see the shipment and update its status."
            />
          </Panel>
        ) : shipment.isPending ? (
          <div className="min-h-96 animate-pulse rounded-xl border bg-card" />
        ) : shipment.isError || !shipment.data ? (
          <Panel bodyClassName="flex items-center justify-center">
            <EmptyState
              icon={PackageSearch}
              title="Shipment not found"
              body="Check the tracking ID and try again."
            />
          </Panel>
        ) : (
          <Panel
            bodyClassName="flex flex-col"
            title={
              <span className="flex flex-wrap items-center gap-3">
                <span className="font-mono">{shortId(shipment.data.id)}</span>
                <StatusBadge status={statusOf(shipment.data)} />
              </span>
            }
            description={`${shipment.data.content} · ${shipment.data.weight} kg · zip ${shipment.data.destination} · ETA ${formatDate(shipment.data.estimated_delivery)}`}
            actions={
              <Button asChild variant="ghost" size="sm" className="text-navy">
                <Link to={`/shipments/${shipment.data.id}`}>Details</Link>
              </Button>
            }
          >
            <UpdateShipmentForm key={shipment.data.id} shipment={shipment.data} />
          </Panel>
        )}
      </div>
    </>
  )
}
