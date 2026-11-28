import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

// One ink-filled primary per screen; outline and ghost for everything else.
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-md border font-medium whitespace-nowrap select-none outline-none transition-[background-color,border-color,color] duration-[var(--dur-micro)] ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-55 aria-busy:cursor-progress aria-busy:opacity-75 aria-invalid:border-bad [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "border-transparent bg-ink text-paper hover:bg-primary-hover active:bg-ink-2",
        outline: "border-rule-2 bg-paper text-ink hover:border-ink-3 hover:bg-paper-2 active:bg-paper-3 aria-expanded:bg-paper-2 aria-pressed:border-ink aria-pressed:bg-paper-3",
        secondary: "border-transparent bg-paper-3 text-ink hover:bg-rule active:bg-rule-2",
        ghost: "border-transparent text-ink-2 hover:bg-paper-3 hover:text-ink active:bg-rule aria-expanded:bg-paper-3",
        destructive: "border-transparent bg-bad text-paper hover:opacity-90",
        link: "h-auto! border-transparent px-0! text-ink underline decoration-rule-2 underline-offset-4 hover:decoration-target",
      },
      size: {
        default: "h-10 px-4 text-[0.9375rem]",
        sm: "h-8 px-3 text-sm",
        lg: "h-11 px-5 text-[0.9375rem]",
        icon: "size-10",
        "icon-sm": "size-8",
        "icon-xs": "size-6 rounded-sm",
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
