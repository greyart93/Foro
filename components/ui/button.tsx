import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-gold text-ink hover:bg-gold-2 hover:shadow-[0_0_44px_-10px_rgba(250,206,109,0.7)] active:scale-[0.98]",
        secondary:
          "border border-line-2 bg-ghost text-fg backdrop-blur hover:border-gold/50 hover:bg-ghost-2 active:scale-[0.98]",
        outline: "border border-line-2 text-fg hover:border-gold hover:text-accent",
        ghost: "text-fg/80 hover:bg-ghost hover:text-fg",
        destructive: "bg-red-500/90 text-white hover:bg-red-500",
        link: "rounded-md text-accent underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-9 px-4 text-xs",
        default: "h-11 px-6",
        lg: "h-14 px-8 text-base",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { buttonVariants };
