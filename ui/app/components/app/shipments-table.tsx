import { ChevronRight } from "lucide-react"
import { useNavigate } from "react-router"

import type { ShipmentRead } from "~/lib/client"
import { formatDate, shortId, statusOf, timeAgo } from "~/lib/utils"

import { StatusBadge } from "./primitives"

export function ShipmentsTable({ shipments }: { shipments: ShipmentRead[] }) {
  const navigate = useNavigate()

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-sm">
        <thead>
          <tr className="border-b text-left text-xs tracking-wide text-muted-foreground uppercase">
            <th className="px-5 py-3 font-semibold">Tracking ID</th>
            <th className="px-5 py-3 font-semibold">Contents</th>
            <th className="px-5 py-3 font-semibold">Destination</th>
            <th className="px-5 py-3 font-semibold">Status</th>
            <th className="px-5 py-3 font-semibold">Created</th>
            <th className="px-5 py-3 font-semibold">ETA</th>
            <th className="w-10 px-5 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y">
          {shipments.map((shipment) => (
            <tr
              key={shipment.id}
              tabIndex={0}
              onClick={() => navigate(`/shipments/${shipment.id}`)}
              onKeyDown={(event) => event.key === "Enter" && navigate(`/shipments/${shipment.id}`)}
              className="cursor-pointer transition-colors hover:bg-canvas focus-visible:bg-canvas focus-visible:outline-none"
            >
              <td className="px-5 py-3.5 font-mono text-[13px] font-medium text-navy">{shortId(shipment.id)}</td>
              <td className="px-5 py-3.5">
                <span className="font-medium text-ink">{shipment.content}</span>
                <span className="ml-2 text-muted-foreground">{shipment.weight} kg</span>
              </td>
              <td className="px-5 py-3.5 text-muted-foreground">Zip {shipment.destination}</td>
              <td className="px-5 py-3.5">
                <StatusBadge status={statusOf(shipment)} />
              </td>
              <td className="px-5 py-3.5 text-muted-foreground" title={formatDate(shipment.created_at)}>
                {timeAgo(shipment.created_at)}
              </td>
              <td className="px-5 py-3.5 text-muted-foreground">{formatDate(shipment.estimated_delivery)}</td>
              <td className="px-5 py-3.5 text-muted-foreground">
                <ChevronRight className="size-4" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
