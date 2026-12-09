import { X } from "lucide-react"
import { useState } from "react"

import { cn } from "~/lib/utils"

export function ZipCodesInput({
  id,
  value,
  onChange,
  onBlur,
  invalid,
  "aria-invalid": ariaInvalid,
  "aria-describedby": describedBy,
}: {
  id?: string
  value: number[]
  onChange: (value: number[]) => void
  onBlur?: () => void
  invalid?: boolean
  "aria-invalid"?: boolean
  "aria-describedby"?: string
}) {
  const isInvalid = invalid || ariaInvalid === true
  const [draft, setDraft] = useState("")

  const commit = (raw: string) => {
    const codes = raw
      .split(/[\s,]+/)
      .map((part) => part.trim())
      .filter((part) => /^\d{3,6}$/.test(part))
      .map(Number)
    if (codes.length) onChange(Array.from(new Set([...value, ...codes])))
    setDraft("")
  }

  return (
    <div
      className={cn(
        "flex min-h-11 w-full flex-wrap items-center gap-1.5 rounded-md border border-input bg-white px-2 py-1.5 dark:bg-input/30 focus-within:border-ring focus-within:ring-1 focus-within:ring-ring",
        isInvalid && "border-destructive ring-1 ring-destructive",
      )}
    >
      {value.map((code) => (
        <span key={code} className="inline-flex h-7 items-center gap-1 rounded bg-navy-50 pr-1 pl-2 text-sm font-medium text-accent-foreground">
          {code}
          <button
            type="button"
            aria-label={`Remove ${code}`}
            onClick={() => onChange(value.filter((item) => item !== code))}
            className="flex size-5 cursor-pointer items-center justify-center rounded hover:bg-navy-100"
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        inputMode="numeric"
        placeholder={value.length ? "Add another" : "e.g. 10110, 10120"}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (["Enter", ",", " ", "Tab"].includes(event.key) && draft.trim()) {
            if (event.key !== "Tab") event.preventDefault()
            commit(draft)
          }
          if (event.key === "Backspace" && !draft && value.length) {
            onChange(value.slice(0, -1))
          }
        }}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedBy}
        onBlur={() => {
          if (draft.trim()) commit(draft)
          onBlur?.()
        }}
        onPaste={(event) => {
          event.preventDefault()
          commit(event.clipboardData.getData("text"))
        }}
        className="h-8 min-w-24 flex-1 bg-transparent px-1 text-base outline-none placeholder:text-muted-foreground md:text-sm"
      />
    </div>
  )
}
