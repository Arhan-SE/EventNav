"use client";

import { forwardRef } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 font-semibold rounded-2xl transition-all duration-150 cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.97]",
  {
    variants: {
      variant: {
        primary: "text-white",
        secondary: "border",
        ghost: "",
        destructive: "bg-red-500 text-white hover:bg-red-600",
        glow: "text-[#080B14] font-bold",
      },
      size: {
        sm: "h-9 px-4 text-xs",
        md: "h-11 px-5 text-sm",
        lg: "h-14 px-6 text-base",
        icon: "h-10 w-10",
        "icon-sm": "h-8 w-8",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, style, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";

    const variantStyles: React.CSSProperties =
      variant === "primary"
        ? { backgroundColor: "var(--accent)", color: "var(--accent-foreground)" }
        : variant === "secondary"
        ? {
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
            color: "var(--text-primary)",
          }
        : variant === "ghost"
        ? { color: "var(--text-secondary)" }
        : variant === "glow"
        ? { background: "var(--gradient-accent, var(--accent))", color: "var(--accent-foreground)" }
        : {};

    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        style={{ ...variantStyles, ...style }}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
