import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-[13px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 active:scale-[0.96] active:opacity-90",
  {
    variants: {
      variant: {
        default: "bg-[#007AFF] text-white shadow-sm shadow-blue-500/25 hover:bg-[#0062CC] hover:shadow-md hover:shadow-blue-500/30 dark:bg-[#0A84FF] dark:hover:bg-[#0071E3]",
        destructive:
          "bg-[#FF3B30] text-white shadow-sm hover:bg-[#D73328] focus-visible:ring-destructive/20 dark:bg-[#FF453A] dark:hover:bg-[#FF6961]",
        outline:
          "border border-black/10 bg-transparent shadow-sm hover:bg-black/5 text-foreground dark:border-white/10 dark:hover:bg-white/10",
        secondary:
          "bg-white border border-black/10 text-black shadow-sm hover:bg-[#F5F5F7] dark:bg-[#1C1C1E] dark:border-white/10 dark:text-white dark:hover:bg-[#2C2C2E]",
        ghost:
          "hover:bg-black/5 text-foreground dark:hover:bg-white/10",
        link: "text-[#007AFF] underline-offset-4 hover:underline dark:text-[#0A84FF]",
      },
      size: {
        default: "h-8 px-4 py-1.5 has-[>svg]:px-3",
        sm: "h-7 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5 text-xs",
        lg: "h-10 rounded-xl px-6 has-[>svg]:px-4 text-base",
        icon: "size-8 rounded-lg",
        "icon-sm": "size-7 rounded-md",
        "icon-lg": "size-10 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
