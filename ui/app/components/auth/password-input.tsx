import { useState } from "react"
import { VscEye, VscEyeClosed } from "react-icons/vsc"

import { Input } from "~/components/ui/input"
import { cn } from "~/lib/utils"

export function PasswordInput({ className, ...props }: React.ComponentProps<typeof Input>) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      <Input {...props} type={visible ? "text" : "password"} className={cn("pr-11", className)} />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
      >
        {visible ? <VscEyeClosed className="size-[18px]" /> : <VscEye className="size-[18px]" />}
      </button>
    </div>
  )
}
