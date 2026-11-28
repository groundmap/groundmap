import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

// Groundmap buttons: one filled primary (overprint magenta), quiet outline and ghost secondaries.
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-transparent font-medium whitespace-nowrap select-none outline-none transition-[background-color,border-color,color,translate] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:not-aria-[haspopup]:translate-y-px disabled:cursor-not-allowed disabled:opacity-55 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-signal text-signal-ink hover:bg-signal-edge active:bg-signal-edge",
        outline: "border-ink-3/70 bg-paper text-ink hover:border-ink-2 hover:bg-paper-2 active:bg-paper-3 aria-expanded:bg-paper-2",
        secondary: "bg-paper-2 text-ink hover:bg-paper-3 active:bg-rule",
        ghost: "text-ink-2 hover:bg-paper-2 hover:text-ink active:bg-paper-3 aria-expanded:bg-paper-2",
        destructive: "bg-destructive text-paper hover:opacity-90",
        link: "text-ink underline decoration-rule-2 underline-offset-4 hover:decoration-signal",
      },
      size: {
        default: "h-10 px-4 text-[0.9375rem]",
        sm: "h-8 px-3 text-sm",
        lg: "h-12 px-5 text-base",
        icon: "size-10",
        "icon-sm": "size-8",
        "icon-xs": "size-6 rounded-md",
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
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
