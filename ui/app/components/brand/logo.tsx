import { cn } from "~/lib/utils"

export function LogoMark({
  className,
  inverted = false,
}: {
  className?: string
  inverted?: boolean
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={cn("size-8 shrink-0", className)}
    >
      <rect x="1" y="17" width="9" height="3.4" rx="1.7" fill={inverted ? "#FF5C77" : "#E8193C"} />
      <rect x="4" y="24" width="7" height="3.4" rx="1.7" fill={inverted ? "#FF5C77" : "#E8193C"} />
      <rect x="1" y="31" width="9" height="3.4" rx="1.7" fill={inverted ? "#FF5C77" : "#E8193C"} />
      <path
        d="M14 15.5 31 8l16 7.5v18L31 41 14 33.5z"
        className={inverted ? "fill-white" : "fill-[#1F4E8C] dark:fill-[#3F7DCF]"}
      />
      <path
        d="M14 15.5 31 8l16 7.5L31 23z"
        className={inverted ? "fill-[#CFE0F5]" : "fill-[#3B73C0] dark:fill-[#79A6E3]"}
      />
      <path
        d="M22.5 11.8 39.4 19.6v6.6l-3.4 1.6v-6.6L19.1 13.3z"
        fill={inverted ? "#1F4E8C" : "#FFFFFF"}
      />
    </svg>
  )
}

export function Logo({
  className,
  inverted = false,
  size = "md",
}: {
  className?: string
  inverted?: boolean
  size?: "sm" | "md" | "lg"
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark
        inverted={inverted}
        className={cn(size === "sm" && "size-7", size === "md" && "size-8", size === "lg" && "size-10")}
      />
      <span
        className={cn(
          "font-heading font-extrabold tracking-tight",
          size === "sm" && "text-lg",
          size === "md" && "text-xl",
          size === "lg" && "text-2xl",
          inverted ? "text-white" : "text-navy",
        )}
      >
        Fast<span className={inverted ? "text-white" : "text-red"}>Ship</span>
      </span>
    </span>
  )
}
