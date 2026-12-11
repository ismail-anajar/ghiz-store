import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const badgeVariants = cva(
  "group/badge inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-[3px] border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] whitespace-nowrap transition-colors focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default:
          "border-foreground bg-primary text-primary-foreground [a]:hover:bg-foreground [a]:hover:text-primary",
        secondary:
          "border-foreground bg-foreground text-background [a]:hover:bg-foreground/90",
        destructive:
          "border-destructive bg-destructive text-destructive-foreground [a]:hover:bg-destructive/90",
        outline: "border-foreground bg-transparent text-foreground [a]:hover:bg-muted",
        ghost:
          "border-transparent bg-transparent text-foreground hover:bg-muted hover:text-foreground",
        link: "border-transparent bg-transparent px-0 text-foreground underline decoration-primary decoration-2 underline-offset-2",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
