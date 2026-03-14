import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border text-xs font-medium transition-all",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary/15 text-primary hover:bg-primary/20",
        secondary:
          "border-transparent bg-foreground/[0.06] text-slate-300 hover:bg-foreground/[0.1]",
        destructive:
          "border-transparent bg-red-500/15 text-red-400",
        outline:
          "border-foreground/10 text-slate-300 bg-foreground/[0.03]",
        gradient:
          "border-violet-500/20 bg-gradient-to-r from-violet-500/10 to-blue-500/10 text-violet-300",
        success:
          "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
        warning:
          "border-amber-500/20 bg-amber-500/10 text-amber-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), "px-2.5 py-0.5", className)} {...props} />
  );
}

export { Badge, badgeVariants };
