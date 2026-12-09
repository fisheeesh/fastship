import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

import { ShipmentStatus, type ShipmentRead } from "./client"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const STATUS_ORDER: ShipmentStatus[] = [
  ShipmentStatus.Placed,
  ShipmentStatus.InTransit,
  ShipmentStatus.OutForDelivery,
  ShipmentStatus.Delivered,
  ShipmentStatus.Cancelled,
]

export const STATUS_META: Record<
  ShipmentStatus,
  { label: string; badge: string; dot: string; color: string; hint: string }
> = {
  [ShipmentStatus.Placed]: {
    label: "Placed",
    badge: "bg-status-placed text-status-placed-fg",
    dot: "bg-navy",
    color: "var(--navy)",
    hint: "Awaiting pickup",
  },
  [ShipmentStatus.InTransit]: {
    label: "In transit",
    badge: "bg-status-transit text-status-transit-fg",
    dot: "bg-orange",
    color: "var(--orange)",
    hint: "Between hubs",
  },
  [ShipmentStatus.OutForDelivery]: {
    label: "Out for delivery",
    badge: "bg-status-out text-status-out-fg",
    dot: "bg-sky",
    color: "var(--sky)",
    hint: "With the rider",
  },
  [ShipmentStatus.Delivered]: {
    label: "Delivered",
    badge: "bg-status-delivered text-status-delivered-fg",
    dot: "bg-green",
    color: "var(--green)",
    hint: "Code confirmed",
  },
  [ShipmentStatus.Cancelled]: {
    label: "Cancelled",
    badge: "bg-status-cancelled text-status-cancelled-fg",
    dot: "bg-red",
    color: "var(--red)",
    hint: "Stopped by seller",
  },
}

export function statusOf(shipment: ShipmentRead): ShipmentStatus {
  return shipment.status ?? shipment.timeline.at(-1)?.status ?? ShipmentStatus.Placed
}

export function shortId(id: string) {
  return `FS-${id.replaceAll("-", "").slice(-8).toUpperCase()}`
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
})
const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
})

export function parseDate(value: string) {
  const hasZone = /(?:[zZ]|[+-]\d{2}:?\d{2})$/.test(value) || !value.includes("T")
  return new Date(hasZone ? value : `${value}Z`)
}

export function formatDate(value?: string | null) {
  return value ? dateFormat.format(parseDate(value)) : "—"
}

export function formatDateTime(value?: string | null) {
  return value ? dateTimeFormat.format(parseDate(value)) : "—"
}

export function timeAgo(value: string) {
  const seconds = Math.round((Date.now() - parseDate(value).getTime()) / 1000)
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ]
  const format = new Intl.RelativeTimeFormat("en", { numeric: "auto" })
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return format.format(-Math.round(seconds / size), unit)
  }
  return "just now"
}
