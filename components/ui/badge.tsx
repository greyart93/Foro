import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase",
  {
    variants: {
      variant: {
        default: "border-line-2 bg-ghost text-fg",
        gold: "border-gold/30 bg-gold/10 text-accent",
        violet:
          "border-[#8b6bff]/30 bg-grape/40 text-[#d9c9ff] light:border-plum/30 light:bg-plum/10 light:text-plum",
        success:
          "border-emerald-400/25 bg-emerald-400/10 text-emerald-300 light:border-emerald-700/30 light:bg-emerald-600/10 light:text-emerald-800",
        warn: "border-amber-400/25 bg-amber-400/10 text-amber-200 light:border-amber-700/30 light:bg-amber-500/10 light:text-amber-800",
        danger: "border-red-400/25 bg-red-400/10 text-red-300 light:border-red-700/30 light:bg-red-500/10 light:text-red-700",
        muted: "border-line bg-ghost text-fog",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { badgeVariants };
