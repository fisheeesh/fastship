import { useId } from "react"

import { cn } from "~/lib/utils"

const BACKDROP = "M60 22C95 2 160 6 190 34c26 24 24 70 0 94-26 24-80 28-120 18C30 136 6 108 10 74c3-28 22-40 50-52Z"
const PAPER = "fill-white dark:fill-[#e4ebf4]"

function Scene({
  label,
  className,
  backdrop = true,
  children,
}: {
  label?: string
  className?: string
  backdrop?: boolean
  children: React.ReactNode
}) {
  return (
    <svg
      viewBox="0 0 220 160"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("h-auto w-full", className)}
    >
      {backdrop && <path d={BACKDROP} className="fill-sky-100" />}
      {children}
    </svg>
  )
}

function Parcel({ x, y, w, h, depth = 7 }: { x: number; y: number; w: number; h: number; depth?: number }) {
  return (
    <g>
      <path d={`m${x} ${y} ${depth}-${depth}h${w}l-${depth} ${depth}Z`} fill="#fbc275" />
      <rect x={x} y={y} width={w} height={h} fill="#f8a83a" />
      <path d={`m${x + w} ${y} ${depth}-${depth}v${h}l-${depth} ${depth}Z`} fill="#e48a0c" />
      <rect x={x + w / 2 - 3} y={y} width="6" height={h * 0.4} fill="#e48a0c" opacity=".6" />
    </g>
  )
}

function Barcode({ x, y, height, width }: { x: number; y: number; height: number; width: number }) {
  const pattern = [1.4, 0.7, 0.7, 1.8, 0.7, 1.2, 0.7, 0.7, 1.6, 0.7, 1.1, 0.7]
  const bars: { x: number; w: number }[] = []
  let cursor = x
  let index = 0
  while (cursor < x + width) {
    const w = pattern[index % pattern.length]
    if (index % 2 === 0) bars.push({ x: cursor, w })
    cursor += w + 0.8
    index++
  }
  return (
    <g fill="#101c33">
      {bars.map((bar) => (
        <rect key={bar.x} x={bar.x} y={y} width={bar.w} height={height} />
      ))}
    </g>
  )
}

export function CreateShipmentArt({ className }: { className?: string }) {
  return (
    <Scene label="A labelled parcel beside a phone with the shipment form" className={className}>
      <path d="M36 76 58 58h82l-22 18Z" fill="#fbc275" />
      <rect x="36" y="76" width="82" height="62" fill="#f8a83a" />
      <path d="m118 76 22-18v62l-22 18Z" fill="#e48a0c" />
      <path d="M70 76 92 58h12L82 76Z" fill="#e48a0c" opacity=".55" />
      <rect x="70" y="76" width="12" height="15" fill="#e48a0c" opacity=".55" />
      <rect x="46" y="97" width="48" height="32" rx="3" className={PAPER} />
      <rect x="51" y="102" width="24" height="3.2" rx="1.6" fill="#1f4e8c" />
      <rect x="51" y="108" width="34" height="2.4" rx="1.2" fill="#9fd3f3" />
      <Barcode x={51} y={114} height={10} width={36} />

      <rect x="146" y="34" width="46" height="88" rx="9" fill="#101c33" />
      <rect x="150" y="40" width="38" height="76" rx="6" className={PAPER} />
      <rect x="155" y="47" width="18" height="3" rx="1.5" fill="#1f4e8c" />
      <rect x="155" y="55" width="28" height="8" rx="2.5" fill="#e3f3fd" />
      <rect x="155" y="66" width="28" height="8" rx="2.5" fill="#e3f3fd" />
      <rect x="155" y="77" width="28" height="8" rx="2.5" fill="#e3f3fd" />
      <rect x="155" y="93" width="28" height="10" rx="5" fill="#e8193c" />
      <circle cx="190" cy="36" r="11" fill="#e8193c" />
      <path d="M190 31v10m-5-5h10" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    </Scene>
  )
}

export function MatchPartnerArt({ className }: { className?: string }) {
  return (
    <Scene label="A map with a route from a parcel to a delivery partner" className={className}>
      <rect x="30" y="34" width="160" height="104" rx="12" className={PAPER} />
      <rect x="30" y="92" width="160" height="10" fill="#e3f3fd" />
      <rect x="88" y="34" width="10" height="104" fill="#e3f3fd" />
      <rect x="146" y="34" width="8" height="104" fill="#e3f3fd" />
      <rect x="30" y="60" width="58" height="6" fill="#e3f3fd" />
      <rect x="106" y="44" width="32" height="40" rx="4" fill="#cbe9fb" />
      <rect x="40" y="110" width="40" height="20" rx="4" fill="#cbe9fb" />
      <rect x="40" y="42" width="40" height="12" rx="3" fill="#cbe9fb" />
      <rect x="162" y="110" width="20" height="20" rx="4" fill="#cbe9fb" />
      <path
        d="M58 116c10-14 24-18 40-18s38 2 46-8 6-12 6-16"
        fill="none"
        stroke="#1f4e8c"
        strokeWidth="3"
        strokeDasharray="6 5"
        strokeLinecap="round"
      />
      <rect x="48" y="108" width="18" height="18" rx="2" fill="#f8a83a" />
      <rect x="54.5" y="108" width="5" height="7" fill="#e48a0c" />
      <path d="M150 24c-11 0-19.5 8.5-19.5 19.2 0 14 19.5 31 19.5 31s19.5-17 19.5-31C169.5 32.5 161 24 150 24Z" fill="#e8193c" />
      <circle cx="150" cy="43" r="7.5" className={PAPER} />
      <circle cx="176" cy="30" r="9" fill="#1f4e8c" />
      <path d="m171.8 30.2 2.9 2.9 5.6-5.8" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </Scene>
  )
}

export function DoorstepArt({ className }: { className?: string }) {
  return (
    <Scene label="A parcel at a front door and a phone showing a delivery code" className={className}>
      <rect x="34" y="42" width="90" height="98" rx="4" className={PAPER} />
      <rect x="50" y="52" width="56" height="88" rx="4" fill="#1f3b66" />
      <rect x="54" y="56" width="48" height="84" rx="3" fill="#1f4e8c" />
      <rect x="61" y="64" width="34" height="26" rx="2" fill="#2d63a8" />
      <rect x="61" y="96" width="34" height="36" rx="2" fill="#2d63a8" />
      <circle cx="93" cy="100" r="2.6" fill="#f8a83a" />
      <rect x="44" y="138" width="68" height="6" rx="2" fill="#e8193c" />
      <path d="m96 114 7-7h30l-7 7Z" fill="#fbc275" />
      <rect x="96" y="114" width="30" height="24" fill="#f8a83a" />
      <path d="m126 114 7-7v24l-7 7Z" fill="#e48a0c" />
      <rect x="108" y="114" width="6" height="10" fill="#e48a0c" opacity=".6" />

      <path d="m140 22-12 20h9l-5 16 14-22h-9l5-14Z" fill="#f8a83a" />

      <rect x="148" y="40" width="44" height="84" rx="9" fill="#101c33" />
      <rect x="152" y="46" width="36" height="72" rx="6" className={PAPER} />
      <circle cx="170" cy="62" r="8" fill="#e8193c" />
      <path d="m166.2 62.2 2.6 2.6 5.2-5.3" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      {[0, 1].map((row) =>
        [0, 1, 2].map((col) => (
          <g key={`${row}-${col}`}>
            <rect x={156 + col * 10.5} y={78 + row * 13} width="8" height="10" rx="2" fill="#e3f3fd" />
            <circle cx={160 + col * 10.5} cy={83 + row * 13} r="1.6" fill="#1f4e8c" />
          </g>
        )),
      )}
      <rect x="156" y="106" width="28" height="4" rx="2" fill="#9fd3f3" />
    </Scene>
  )
}

export function ShopArt({ className }: { className?: string }) {
  const stripes = [0, 1, 2, 3, 4, 5]
  return (
    <Scene label="A small shop with parcels in the window" className={className}>
      <rect x="78" y="22" width="64" height="16" rx="4" fill="#1f4e8c" />
      <rect x="90" y="28" width="40" height="4" rx="2" fill="#fff" />
      <rect x="52" y="52" width="116" height="84" className={PAPER} />
      {stripes.map((index) => (
        <g key={index}>
          <rect
            x={46 + index * 21.33}
            y="40"
            width="21.33"
            height="18"
            fill={index % 2 ? "#ffffff" : "#e8193c"}
          />
          <path
            d={`M${46 + index * 21.33} 58a10.67 10.67 0 0 0 21.33 0Z`}
            fill={index % 2 ? "#ffffff" : "#e8193c"}
          />
        </g>
      ))}
      <rect x="62" y="78" width="50" height="40" rx="3" fill="#e3f3fd" />
      <rect x="62" y="108" width="50" height="4" fill="#9fd3f3" />
      <Parcel x={68} y={92} w={16} h={16} depth={5} />
      <Parcel x={89} y={96} w={14} h={12} depth={4} />
      <rect x="122" y="76" width="36" height="60" rx="3" fill="#1f4e8c" />
      <rect x="128" y="84" width="24" height="20" rx="2" fill="#2d63a8" />
      <circle cx="151" cy="112" r="2.4" fill="#f8a83a" />
      <rect x="40" y="134" width="140" height="5" rx="2.5" fill="#9fd3f3" />
    </Scene>
  )
}

export function RiderArt({ className }: { className?: string }) {
  return (
    <Scene label="A delivery scooter carrying a parcel" className={className}>
      <path d="M22 76h22M16 90h22M26 104h16" stroke="#e8193c" strokeWidth="4" strokeLinecap="round" />
      <Parcel x={56} y={52} w={40} h={34} depth={8} />
      <rect x="66" y="64" width="20" height="10" rx="2" className={PAPER} />
      <path d="M52 92h66c10 0 18 6 22 16l4 10H60c-6 0-10-4-10-10v-14c0-1 1-2 2-2Z" fill="#1f4e8c" />
      <rect x="92" y="82" width="30" height="10" rx="5" fill="#101c33" />
      <path d="M144 118 158 54" stroke="#1f4e8c" strokeWidth="9" strokeLinecap="round" />
      <path d="M150 52h18" stroke="#101c33" strokeWidth="6" strokeLinecap="round" />
      <circle cx="162" cy="66" r="5" fill="#f8a83a" />
      <path d="M140 118h30" stroke="#1f4e8c" strokeWidth="8" strokeLinecap="round" />
      <circle cx="70" cy="122" r="17" fill="#101c33" />
      <circle cx="70" cy="122" r="6.5" className={PAPER} />
      <circle cx="164" cy="122" r="17" fill="#101c33" />
      <circle cx="164" cy="122" r="6.5" className={PAPER} />
    </Scene>
  )
}

export function TrackSearchArt({ className }: { className?: string }) {
  return (
    <Scene label="A magnifying glass over a parcel's route" className={className}>
      <path
        d="M40 124c22-2 30-26 56-28s38 18 62 4 18-44 30-54"
        fill="none"
        stroke="#1f4e8c"
        strokeWidth="3"
        strokeDasharray="6 6"
        strokeLinecap="round"
        opacity=".5"
      />
      <Parcel x={28} y={110} w={24} h={20} />
      <path d="m176 40 18-14 18 14v4h-36Z" fill="#1f4e8c" />
      <rect x="180" y="44" width="28" height="24" className={PAPER} />
      <rect x="190" y="52" width="9" height="16" rx="1.5" fill="#e8193c" />
      <rect x="128" y="96" width="10" height="34" rx="5" fill="#101c33" transform="rotate(-42 133 113)" />
      <circle cx="108" cy="78" r="30" className={PAPER} />
      <circle cx="108" cy="78" r="30" fill="#e3f3fd" opacity=".7" />
      <circle cx="108" cy="78" r="30" fill="none" stroke="#1f4e8c" strokeWidth="7" />
      <Parcel x={96} y={76} w={20} h={16} depth={6} />
      <path d="M92 62a18 18 0 0 1 14-8" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </Scene>
  )
}

export function TrackNotFoundArt({ className }: { className?: string }) {
  return (
    <Scene label="An open empty parcel box" className={className}>
      <path d="M70 82 88 68h62l-18 14Z" fill="#c46f05" />
      <path d="m70 82-16-18 34-6 0 10Z" fill="#fbc275" />
      <path d="m132 82 30-12 4-16-16 14Z" fill="#fbc275" />
      <path d="M88 68 96 48h48l6 20Z" fill="#f8a83a" />
      <rect x="70" y="82" width="62" height="50" fill="#f8a83a" />
      <path d="m132 82 18-14v50l-18 14Z" fill="#e48a0c" />
      <rect x="80" y="112" width="26" height="12" rx="2" className={PAPER} />
      <rect x="84" y="116" width="14" height="2.4" rx="1.2" fill="#1f4e8c" />
      <circle cx="160" cy="36" r="16" fill="#1f4e8c" />
      <path
        d="M154.5 31.5a5.5 5.5 0 1 1 7.6 5.1c-1.4.6-2.1 1.5-2.1 3v1.4"
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="160" cy="46" r="1.9" fill="#fff" />
      <path d="M52 44l-6-4M58 34l-2-7M184 76l7-2" stroke="#9fd3f3" strokeWidth="3" strokeLinecap="round" />
    </Scene>
  )
}

export function RouteMapArt({ className }: { className?: string }) {
  return (
    <Scene backdrop={false} className={className}>
      <rect width="220" height="160" className="fill-sky-50" />
      <rect y="96" width="220" height="14" className="fill-white dark:fill-[#1d3348]" />
      <rect x="70" width="14" height="160" className="fill-white dark:fill-[#1d3348]" />
      <rect x="160" width="12" height="160" className="fill-white dark:fill-[#1d3348]" />
      <rect y="40" width="70" height="9" className="fill-white dark:fill-[#1d3348]" />
      <rect x="96" y="16" width="52" height="66" rx="6" className="fill-sky-100" />
      <rect x="12" y="120" width="46" height="30" rx="6" className="fill-sky-100" />
      <rect x="184" y="120" width="30" height="30" rx="6" className="fill-sky-100" />
      <rect x="12" y="58" width="46" height="28" rx="6" className="fill-sky-100" />
      <path
        d="M30 134c4-18 20-31 47-31s50 0 72-4 18-26 18-46"
        fill="none"
        stroke="#1f4e8c"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="10 8"
      />
      <circle cx="30" cy="134" r="9" fill="#1f4e8c" />
      <circle cx="30" cy="134" r="4" fill="#fff" />
      <path d="M167 12c-12 0-21 9-21 20.5C146 48 167 66 167 66s21-18 21-33.5C188 21 179 12 167 12Z" fill="#e8193c" />
      <circle cx="167" cy="32" r="8" fill="#fff" />
    </Scene>
  )
}

export function CookieArt({ className }: { className?: string }) {
  const maskId = `cookie-bite-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn("h-auto w-full", className)}>
      <mask id={maskId}>
        <rect width="64" height="64" fill="white" />
        <circle cx="53" cy="11" r="10" fill="black" />
        <circle cx="60" cy="24" r="7" fill="black" />
      </mask>
      <g mask={`url(#${maskId})`}>
        <circle cx="31" cy="34" r="26" fill="#e48a0c" />
        <circle cx="31" cy="34" r="23" fill="#f8a83a" />
        <circle cx="29" cy="31" r="19" fill="#fbc275" opacity=".45" />
        <rect x="19" y="21" width="7" height="6" rx="2.5" fill="#1f4e8c" />
        <rect x="35" y="27" width="6" height="7" rx="2.5" fill="#101c33" />
        <rect x="22" y="40" width="7" height="6" rx="2.5" fill="#101c33" />
        <rect x="39" y="44" width="6" height="5" rx="2.2" fill="#1f4e8c" />
        <rect x="12" y="32" width="5" height="5" rx="2" fill="#1f4e8c" />
        <rect x="30" y="50" width="5" height="4" rx="1.8" fill="#1f4e8c" />
      </g>
      <circle cx="49" cy="26" r="1.8" fill="#e48a0c" />
      <circle cx="54" cy="32" r="1.3" fill="#e48a0c" />
      <circle cx="44" cy="20" r="1.2" fill="#e48a0c" />
    </svg>
  )
}
