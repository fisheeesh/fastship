import { ArrowDownWideNarrow, ArrowUpNarrowWide, Inbox, PackagePlus } from "lucide-react"
import { motion } from "motion/react"
import { Link, useSearchParams } from "react-router"

import { EmptyState, PageHeader, Pagination, Panel, SkeletonRows } from "~/components/app/primitives"
import { ShipmentsTable } from "~/components/app/shipments-table"
import { Button } from "~/components/ui/button"
import { useSession } from "~/contexts/auth-context"
import { ShipmentStatus } from "~/lib/client"
import { useShipments, useShipmentStats } from "~/lib/queries"
import { cn, STATUS_META, STATUS_ORDER } from "~/lib/utils"

export function meta() {
  return [{ title: "Shipments ~ FastShip" }]
}

const PAGE_SIZE = 10

export default function ShipmentsPage() {
  const session = useSession()
  const [params, setParams] = useSearchParams()

  const statusParam = params.get("status")
  const status = STATUS_ORDER.includes(statusParam as ShipmentStatus) ? (statusParam as ShipmentStatus) : null
  const page = Math.max(1, Number(params.get("page")) || 1)
  const order = params.get("order") === "asc" ? "asc" : "desc"

  const stats = useShipmentStats(session.role)
  const shipments = useShipments(session.role, { page, page_size: PAGE_SIZE, order, status })

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) next.delete(key)
      else next.set(key, value)
    }
    setParams(next, { preventScrollReset: true })
  }

  const tabs = [
    { value: null, label: "All", count: stats.data?.total },
    ...STATUS_ORDER.map((value) => ({ value, label: STATUS_META[value].label, count: stats.data?.[value] })),
  ]

  return (
    <>
      <PageHeader
        title="Shipments"
        description={
          session.role === "seller"
            ? "Every parcel you've sent, newest first."
            : "Parcels assigned to you across your zip codes."
        }
        actions={
          session.role === "seller" && (
            <Button asChild>
              <Link to="/shipments/new">
                <PackagePlus /> New shipment
              </Link>
            </Button>
          )
        }
      />

      <Panel bodyClassName="p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-3 py-2">
          <div role="tablist" aria-label="Filter by status" className="flex flex-wrap gap-1">
            {tabs.map((tab) => {
              const active = tab.value === status
              return (
                <button
                  key={tab.label}
                  role="tab"
                  aria-selected={active}
                  onClick={() => update({ status: tab.value, page: null })}
                  className={cn(
                    "relative flex h-9 cursor-pointer items-center rounded-md px-3 text-sm font-medium transition-colors duration-300",
                    active ? "text-navy" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="status-tab-pill"
                      className="absolute inset-0 rounded-md bg-navy-50"
                      transition={{ type: "spring", stiffness: 420, damping: 38 }}
                    />
                  )}
                  <span className="relative flex items-center gap-2">
                    {tab.label}
                    <span
                      className={cn(
                        "rounded px-1.5 text-xs tabular-nums transition-colors duration-300",
                        active ? "bg-card text-navy" : "bg-muted text-muted-foreground",
                      )}
                    >
                      {tab.count ?? "·"}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => update({ order: order === "desc" ? "asc" : "desc", page: null })}
          >
            {order === "desc" ? <ArrowDownWideNarrow /> : <ArrowUpNarrowWide />}
            {order === "desc" ? "Newest first" : "Oldest first"}
          </Button>
        </div>

        {shipments.isPending ? (
          <SkeletonRows rows={8} />
        ) : shipments.data && shipments.data.items.length > 0 ? (
          <div className={cn(shipments.isPlaceholderData && "opacity-60 transition-opacity")}>
            <ShipmentsTable shipments={shipments.data.items} />
            <Pagination
              page={shipments.data.page}
              totalPages={shipments.data.total_pages}
              total={shipments.data.total}
              pageSize={shipments.data.page_size}
              onPageChange={(next) => update({ page: String(next) })}
            />
          </div>
        ) : (
          <EmptyState
            icon={Inbox}
            title={status ? `No ${STATUS_META[status].label.toLowerCase()} shipments` : "No shipments yet"}
            body={
              status
                ? "Nothing matches this filter right now. Try another status."
                : session.role === "seller"
                  ? "Create a shipment and it will show up here with live status."
                  : "When sellers ship to your zip codes, the parcels land here."
            }
            action={
              status ? (
                <Button variant="outline" onClick={() => update({ status: null, page: null })}>
                  Show all shipments
                </Button>
              ) : null
            }
          />
        )}
      </Panel>
    </>
  )
}
