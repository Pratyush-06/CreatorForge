import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40",
  {
    variants: {
      variant: {
        default:
          "bg-foreground/[0.08] text-white border border-foreground/[0.08] hover:bg-foreground/[0.12] hover:border-foreground/[0.15]",
        destructive:
          "bg-red-500/15 text-red-400 border border-red-500/20 hover:bg-red-500/20",
        outline:
          "border border-foreground/[0.1] bg-transparent text-slate-300 hover:bg-foreground/[0.05] hover:text-white hover:border-foreground/[0.15]",
        secondary:
          "bg-foreground/[0.05] text-slate-300 hover:bg-foreground/[0.08] hover:text-white",
        ghost:
          "text-slate-400 hover:bg-foreground/[0.05] hover:text-slate-200",
        link: "text-violet-400 underline-offset-4 hover:underline",
        gradient:
          "gradient-bg text-white shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]",
        "outline-gradient":
          "gradient-border text-white hover:shadow-md hover:shadow-violet-500/20",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-11 rounded-lg px-7 text-base",
        xl: "h-13 rounded-xl px-8 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
