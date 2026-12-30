import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-xl border-2 border-transparent bg-clip-padding text-[18px] font-bold whitespace-nowrap transition-all outline-none select-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-55 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        default: 'border-[#2f253a] bg-[#fedc2a] text-[#2f253a] hover:underline',
        outline: 'border-[#2f253a] bg-background text-foreground hover:underline',
        secondary: 'border-[#2f253a] bg-background text-foreground hover:underline',
        ghost: 'text-foreground hover:underline',
        destructive: 'border-destructive bg-background text-destructive hover:underline',
        link: 'text-accent underline underline-offset-4 hover:decoration-2',
      },
      size: {
        default: 'min-h-12 gap-2 px-5 py-2',
        xs: 'min-h-12 gap-1.5 px-3 py-2 text-[16px]',
        sm: 'min-h-12 gap-1.5 px-4 py-2 text-[16px] [&_svg:not([class*=\'size-\'])]:size-4',
        lg: 'min-h-14 gap-2 px-6 py-2.5',
        icon: 'size-12',
        'icon-xs': 'size-12',
        'icon-sm': 'size-12',
        'icon-lg': 'size-12',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant = 'default',
  size = 'default',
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
