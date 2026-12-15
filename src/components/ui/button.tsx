import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "editorial-button inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-sans text-sm font-bold tracking-tight transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground shadow-button hover:-translate-y-0.5 hover:bg-primary-strong",
        dark: "bg-ink text-on-ink hover:-translate-y-0.5 hover:bg-ink-soft",
        course: "bg-course text-course-foreground hover:-translate-y-0.5 hover:bg-course-strong",
        outline: "border border-ink/20 bg-transparent text-ink hover:border-ink hover:bg-surface",
        onDark: "border border-on-ink/30 bg-transparent text-on-ink hover:border-primary hover:text-primary",
        ghost: "bg-transparent text-ink hover:bg-surface",
      },
      size: {
        default: "min-h-11 px-6 py-3",
        lg: "min-h-14 px-7 py-4 text-base",
        sm: "min-h-9 px-4 py-2 text-xs",
        icon: "size-11 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  },
);

export type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { Button, buttonVariants };
