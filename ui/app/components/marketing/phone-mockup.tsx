import { Bell, House, Package, ScanLine, User } from "lucide-react"

import { RouteMapArt } from "~/components/brand/illustrations"
import { Blob } from "~/components/marketing/blob"

const DELIVERING = [
  { name: "Wireless earbuds", zip: "10200", eta: "Today" },
  { name: "Contract documents", zip: "10120", eta: "Today" },
  { name: "Monstera plant", zip: "10400", eta: "1 day" },
]

const EVENTS = [
  { label: "Out for delivery", time: "09:12", tone: "bg-sky" },
  { label: "In transit · 10400", time: "07:40", tone: "bg-orange" },
  { label: "Placed", time: "Yesterday", tone: "bg-navy" },
]

export function PhoneMockup() {
  return (
    <div className="relative flex min-h-[460px] items-center justify-center select-none" aria-hidden="true">
      <Blob className="top-1/2 left-1/2 h-[330px] w-[340px] -translate-x-1/2 -translate-y-1/2 text-sky-100 sm:h-[420px] sm:w-[440px]" />

      <div className="relative">
        <div className="w-[248px] rounded-[40px] bg-[#101c33] p-2 dark:bg-[#1c2636]">
          <div className="relative overflow-hidden rounded-[32px] bg-card">
            <span className="absolute top-2 left-1/2 h-[18px] w-20 -translate-x-1/2 rounded-full bg-[#101c33] dark:bg-[#1c2636]" />

            <div className="flex items-center justify-between px-5 pt-9">
              <div>
                <p className="text-[9px] text-muted-foreground">Good morning</p>
                <p className="font-heading text-[13px] font-bold text-foreground">Fish Rider</p>
              </div>
              <span className="grid size-7 place-items-center rounded-full bg-sky-100 text-navy">
                <Bell className="size-3.5" />
              </span>
            </div>

            <div className="mx-4 mt-3 overflow-hidden rounded-2xl">
              <RouteMapArt className="block" />
            </div>

            <div className="px-5 pt-3">
              <div className="flex justify-between text-[10px] font-medium">
                <span className="text-foreground">Today's route</span>
                <span className="text-navy">8 of 12</span>
              </div>
              <div className="mt-1.5 h-1 rounded-full bg-muted">
                <div className="h-1 w-2/3 rounded-full bg-navy" />
              </div>
            </div>

            <div className="mt-4 rounded-t-[22px] bg-navy-surface px-4 pt-4 pb-2 text-white">
              <div className="mb-2.5 flex items-center justify-between text-xs">
                <span className="font-heading font-semibold">Delivering</span>
                <span className="text-[10px] text-white/70">View all</span>
              </div>
              <ul className="space-y-2.5">
                {DELIVERING.map((item) => (
                  <li key={item.name} className="flex items-center gap-2.5">
                    <span className="flex size-7 items-center justify-center rounded-md bg-white/95 text-navy-surface">
                      <Package className="size-3.5" />
                    </span>
                    <span className="flex-1">
                      <span className="block text-[11px] font-semibold">{item.name}</span>
                      <span className="block text-[9px] text-white/70">Zip {item.zip}</span>
                    </span>
                    <span className="text-[10px] font-medium">{item.eta}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center justify-around border-t border-white/15 pt-2.5 text-white/60">
                <House className="size-3.5 text-white" />
                <ScanLine className="size-3.5" />
                <User className="size-3.5" />
              </div>
            </div>
          </div>
        </div>

        <div className="absolute top-[104px] -left-[118px] hidden w-36 rounded-xl border bg-card px-3.5 py-3 sm:block">
          <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Next stop</p>
          <p className="mt-1 text-xs font-semibold text-foreground">Wireless earbuds</p>
          <p className="mt-0.5 text-[10px] text-muted-foreground">Zip 10200 · 4 min away</p>
        </div>

        <div className="absolute top-[196px] -right-[150px] hidden w-44 space-y-2 rounded-xl border bg-card p-3 sm:block">
          {EVENTS.map((event) => (
            <div key={event.label} className="flex items-center gap-2 text-[10px]">
              <span className={`size-2 shrink-0 rounded-full ${event.tone}`} />
              <span className="flex-1 font-medium text-foreground">{event.label}</span>
              <span className="text-muted-foreground">{event.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
