import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * Pill buttons. `default` is the ink-black primary ("+ Add employee"),
 * `outline` the white secondary pill, `secondary` a soft grey pill and `ghost`
 * a bare icon/text button. Hover washes use the `overlay` ink so they work on
 * any surface.
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-full border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-[background-color,border-color,color,box-shadow,opacity] outline-none select-none focus-visible:ring-4 focus-visible:ring-ring/25 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-4 aria-invalid:ring-destructive/15 motion-reduce:transition-none motion-reduce:active:not-aria-[haspopup]:translate-y-0 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-raised hover:bg-primary/85 active:bg-primary/90",
        outline:
          "border-overlay/[0.08] bg-card text-foreground shadow-raised hover:bg-overlay/[0.03] aria-expanded:bg-overlay/[0.04]",
        secondary:
          "bg-overlay/[0.05] text-foreground hover:bg-overlay/[0.08] aria-expanded:bg-overlay/[0.08]",
        ghost:
          "text-muted-foreground hover:bg-overlay/[0.05] hover:text-foreground aria-expanded:bg-overlay/[0.05] aria-expanded:text-foreground",
        destructive:
          "bg-alarm/10 text-alarm hover:bg-alarm/15 focus-visible:ring-alarm/20",
        link: "text-sea underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-10 gap-1.5 px-5 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        xs: "h-7 gap-1 px-2.5 text-xs has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1 px-3.5 text-[0.8125rem] has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-11 gap-2 px-6 has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5",
        icon: "size-10",
        "icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-8",
        "icon-lg": "size-11",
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
  render,
  nativeButton,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      render={render}
      // When the button is rendered as another element (e.g. a Link/anchor via
      // `render`), tell Base UI it isn't a native <button> so it applies the
      // correct a11y semantics instead of warning.
      nativeButton={render != null ? nativeButton ?? false : nativeButton}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
