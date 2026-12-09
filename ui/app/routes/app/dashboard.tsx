import {
  ArrowRight,
  CircleCheck,
  CircleX,
  Inbox,
  PackagePlus,
  ScanQrCode,
  TrendingUp,
  Truck,
} from "lucide-react"
import { motion } from "motion/react"
import { useMemo } from "react"
import { Link } from "react-router"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"

import { EmptyState, PageHeader, Panel, SkeletonRows } from "~/components/app/primitives"
import { ShipmentsTable } from "~/components/app/shipments-table"
import { Button } from "~/components/ui/button"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "~/components/ui/chart"
import { DotPattern } from "~/components/ui/dot-pattern"
import { NumberTicker } from "~/components/ui/number-ticker"
import { useSession } from "~/contexts/auth-context"
import type { ShipmentRead, ShipmentStats } from "~/lib/client"
import { useProfile, useShipments, useShipmentStats } from "~/lib/queries"
import { cn, parseDate, STATUS_META, STATUS_ORDER } from "~/lib/utils"

export function meta() {
  return [{ title: "Overview ~ FastShip" }]
}

const DAY = 86_400_000
const TREND_DAYS = 14

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

function activeCount(stats?: ShipmentStats) {
  return stats ? stats.placed + stats.in_transit + stats.out_for_delivery : 0
}

function dailyTrend(shipments: ShipmentRead[]) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const days = Array.from({ length: TREND_DAYS }, (_, index) => {
    const date = new Date(today.getTime() - (TREND_DAYS - 1 - index) * DAY)
    return { key: date.toDateString(), label: date.toLocaleDateString("en-GB", { day: "numeric", month: "short" }), count: 0 }
  })
  const byKey = new Map(days.map((day) => [day.key, day]))
  for (const shipment of shipments) {
    const day = byKey.get(parseDate(shipment.created_at).toDateString())
    if (day) day.count += 1
  }
  return days
}

const trendConfig = { count: { label: "Created", color: "#ffffff" } } satisfies ChartConfig

function TotalCard({
  total,
  thisWeek,
  trend,
  loading,
}: {
  total: number
  thisWeek: number
  trend: ReturnType<typeof dailyTrend>
  loading: boolean
}) {
  return (
    <div className="relative isolate flex min-h-[168px] flex-col overflow-hidden rounded-xl bg-navy-surface p-5 text-white">
      <DotPattern
        width={14}
        height={14}
        className="-z-10 text-white/15 [mask-image:radial-gradient(220px_circle_at_top_right,white,transparent)]"
      />
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-white/75">Total shipments</p>
        <span className="inline-flex h-6 items-center gap-1 rounded-full bg-white/12 px-2 text-xs font-semibold">
          <TrendingUp className="size-3.5" /> {thisWeek} this week
        </span>
      </div>
      {loading ? (
        <div className="mt-3 h-9 w-20 animate-pulse rounded bg-white/15" />
      ) : (
        <NumberTicker value={total} className="mt-2 font-heading text-[2.4rem] leading-none font-bold tracking-tight text-white" />
      )}
      <div className="mt-auto -mx-5 -mb-5 h-14 pt-2" aria-hidden="true">
        <ChartContainer config={trendConfig} className="aspect-auto h-full w-full">
          <AreaChart data={trend} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
            <Area
              dataKey="count"
              type="monotone"
              stroke="var(--color-count)"
              strokeWidth={2}
              strokeOpacity={0.9}
              fill="var(--color-count)"
              fillOpacity={0.12}
              isAnimationActive
            />
          </AreaChart>
        </ChartContainer>
      </div>
    </div>
  )
}

function ShareMeter({ share, tone }: { share: number; tone: string }) {
  const ticks = 24
  const filled = Math.round(share * ticks)
  return (
    <div className="flex h-5 items-end gap-[3px]" aria-hidden="true">
      {Array.from({ length: ticks }).map((_, index) => (
        <motion.span
          key={index}
          initial={{ opacity: 0, scaleY: 0.3 }}
          animate={{ opacity: 1, scaleY: 1 }}
          transition={{ delay: index * 0.015, duration: 0.25 }}
          className={cn("h-full flex-1 origin-bottom rounded-full", index < filled ? tone : "bg-muted")}
        />
      ))}
    </div>
  )
}

function StatCard({
  label,
  value,
  total,
  icon: Icon,
  iconTone,
  meterTone,
  loading,
}: {
  label: string
  value: number
  total: number
  icon: typeof Truck
  iconTone: string
  meterTone: string
  loading: boolean
}) {
  const share = total ? value / total : 0
  return (
    <div className="flex min-h-[168px] flex-col rounded-xl border bg-card p-5">
      <div className="flex items-center gap-2.5">
        <span className={cn("grid size-8 place-items-center rounded-lg", iconTone)}>
          <Icon className="size-4" />
        </span>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2">
        {loading ? (
          <div className="h-9 w-16 animate-pulse rounded bg-muted" />
        ) : (
          <NumberTicker value={value} className="font-heading text-[2.4rem] leading-none font-bold tracking-tight text-foreground" />
        )}
        <span className="text-sm font-semibold text-muted-foreground tabular-nums">{Math.round(share * 100)}%</span>
      </div>
      <div className="mt-auto pt-4">
        <ShareMeter share={share} tone={meterTone} />
        <p className="mt-2 text-xs text-muted-foreground">of all shipments</p>
      </div>
    </div>
  )
}

const breakdownConfig = { count: { label: "Shipments", color: "var(--navy)" } } satisfies ChartConfig

function StatusBreakdown({ stats, className }: { stats?: ShipmentStats; className?: string }) {
  const total = stats?.total ?? 0
  const data = STATUS_ORDER.map((status) => ({
    status,
    label: STATUS_META[status].label,
    count: stats?.[status] ?? 0,
  }))

  return (
    <Panel title="Status breakdown" description="Where every shipment is right now" className={className}>
      <div className="grid h-full gap-6 md:grid-cols-[minmax(0,1fr)_220px]">
        <ChartContainer config={breakdownConfig} className="aspect-auto h-[260px] w-full">
          <BarChart data={data} margin={{ top: 24, right: 4, bottom: 0, left: 4 }} barCategoryGap="28%">
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={10} interval={0} fontSize={12} />
            <YAxis hide allowDecimals={false} />
            <ChartTooltip cursor={{ fill: "var(--muted)", radius: 6 }} content={<ChartTooltipContent hideIndicator />} />
            <Bar dataKey="count" fill="var(--color-count)" radius={[4, 4, 0, 0]} maxBarSize={56}>
              <LabelList dataKey="count" position="top" offset={8} className="fill-foreground" fontSize={13} fontWeight={700} />
            </Bar>
          </BarChart>
        </ChartContainer>

        <ul className="flex flex-col justify-center divide-y self-center md:border-l md:pl-6">
          {data.map(({ status, label, count }) => (
            <li key={status} className="flex items-center gap-3 py-2.5 text-sm first:pt-0 last:pb-0">
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{label}</span>
                <span className="block text-xs text-muted-foreground">{STATUS_META[status].hint}</span>
              </span>
              <span className="font-heading text-base font-bold tabular-nums">{count}</span>
              <span className="w-9 text-right text-xs text-muted-foreground tabular-nums">
                {total ? Math.round((count / total) * 100) : 0}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  )
}

function CapacityPanel({ active }: { active: number }) {
  const profile = useProfile("partner")
  const capacity = profile.data && "max_handling_capacity" in profile.data ? profile.data.max_handling_capacity : 0
  const percent = capacity ? Math.min(100, Math.round((active / capacity) * 100)) : 0

  return (
    <Panel title="Your capacity" description="Parcels in hand versus your limit" className="h-full" bodyClassName="flex flex-col">
      <p className="font-heading text-[2.4rem] leading-none font-bold">
        {active}
        <span className="text-lg font-semibold text-muted-foreground"> / {capacity || "—"}</span>
      </p>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={cn("h-2 rounded-full", percent >= 90 ? "bg-red" : "bg-navy")}
        />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        {capacity - active > 0
          ? `Room for ${capacity - active} more. New shipments in your zip codes come to you first.`
          : "You're at capacity. New shipments go to other partners until you deliver some."}
      </p>
      <div className="mt-6 flex flex-1 items-end justify-center rounded-lg bg-sky-50 px-4 pt-4">
        <img src="/illustrations/logistics.svg" alt="" className="h-32 w-auto" />
      </div>
      <Button asChild variant="outline" className="mt-5 w-full">
        <Link to="/account">Edit zip codes and capacity</Link>
      </Button>
    </Panel>
  )
}

function ShipPanel() {
  return (
    <Panel title="Ship something new" description="A partner is assigned the moment you submit" className="h-full" bodyClassName="flex flex-col">
      <div className="relative flex min-h-44 flex-1 items-end justify-center overflow-hidden rounded-lg bg-sky-50 px-4 pt-6">
        <motion.img
          src="/illustrations/scooter.svg"
          alt=""
          className="relative h-36 w-auto"
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
      <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
        <li className="flex items-center gap-2">
          <CircleCheck className="size-4 text-green" /> Partner matched by zip code and capacity
        </li>
        <li className="flex items-center gap-2">
          <CircleCheck className="size-4 text-green" /> Customer emailed a tracking link
        </li>
      </ul>
      <Button asChild className="mt-5 w-full">
        <Link to="/shipments/new">
          <PackagePlus /> Create a shipment
        </Link>
      </Button>
    </Panel>
  )
}

export default function DashboardPage() {
  const session = useSession()
  const stats = useShipmentStats(session.role)
  const latest = useShipments(session.role, { page: 1, page_size: 100, order: "desc" })
  const loading = stats.isPending
  const total = stats.data?.total ?? 0
  const active = activeCount(stats.data)
  const firstName = session.name.split(" ")[0]

  const items = latest.data?.items ?? []
  const trend = useMemo(() => dailyTrend(items), [items])
  const thisWeek = trend.slice(-7).reduce((sum, day) => sum + day.count, 0)

  return (
    <>
      <PageHeader
        title={`${greeting()}${firstName ? `, ${firstName}` : ""}`}
        description={
          session.role === "seller"
            ? "Here's how your shipments are moving today."
            : "Here's your delivery workload today."
        }
        actions={
          session.role === "seller" ? (
            <Button asChild>
              <Link to="/shipments/new">
                <PackagePlus /> New shipment
              </Link>
            </Button>
          ) : (
            <Button asChild>
              <Link to="/scan">
                <ScanQrCode /> Scan a parcel
              </Link>
            </Button>
          )
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TotalCard total={total} thisWeek={thisWeek} trend={trend} loading={loading} />
        <StatCard label="Active" value={active} total={total} icon={Truck} iconTone="bg-status-transit text-status-transit-fg" meterTone="bg-orange" loading={loading} />
        <StatCard label="Delivered" value={stats.data?.delivered ?? 0} total={total} icon={CircleCheck} iconTone="bg-status-delivered text-status-delivered-fg" meterTone="bg-green" loading={loading} />
        <StatCard label="Cancelled" value={stats.data?.cancelled ?? 0} total={total} icon={CircleX} iconTone="bg-status-cancelled text-status-cancelled-fg" meterTone="bg-red" loading={loading} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <StatusBreakdown stats={stats.data} className="lg:col-span-2" />
        {session.role === "partner" ? <CapacityPanel active={active} /> : <ShipPanel />}
      </div>

      <Panel
        title="Recent shipments"
        actions={
          <Button asChild variant="ghost" size="sm" className="text-navy">
            <Link to="/shipments">
              View all <ArrowRight />
            </Link>
          </Button>
        }
        bodyClassName="p-0"
      >
        {latest.isPending ? (
          <SkeletonRows />
        ) : items.length > 0 ? (
          <ShipmentsTable shipments={items.slice(0, 5)} />
        ) : (
          <EmptyState
            icon={Inbox}
            title="No shipments yet"
            body={
              session.role === "seller"
                ? "Create your first shipment and FastShip will find a delivery partner for it."
                : "Shipments to your zip codes will appear here as soon as sellers create them."
            }
            action={
              session.role === "seller" && (
                <Button asChild>
                  <Link to="/shipments/new">Create a shipment</Link>
                </Button>
              )
            }
          />
        )}
      </Panel>
    </>
  )
}
