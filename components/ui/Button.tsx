"use client";

import { forwardRef } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { Loader2 } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "live";
type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  loadingText?: string;
  disabled?: boolean;
  fullWidth?: boolean;
  children: React.ReactNode;
  className?: string;
} & Omit<HTMLMotionProps<"button">, "children">;

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-[#6c63ff] hover:bg-[#8b85ff] text-white border border-[#6c63ff] shadow-[0_0_20px_#6c63ff33]",
  secondary:
    "bg-transparent hover:bg-[#1e1e32] text-[#f0f0ff] border border-[#2a2a42] hover:border-[#6c63ff]",
  ghost:
    "bg-transparent hover:bg-[#1e1e32] text-[#8888aa] hover:text-[#f0f0ff] border border-transparent",
  danger:
    "bg-[#ff444420] hover:bg-[#ff444440] text-[#ff4444] border border-[#ff444440] hover:border-[#ff4444]",
  live:
    "bg-[#00e5a0] hover:bg-[#00ffb3] text-[#080810] border border-[#00e5a0] shadow-[0_0_20px_#00e5a040] font-semibold",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs gap-1.5",
  md: "px-4 py-2.5 text-sm gap-2",
  lg: "px-6 py-3.5 text-base gap-2.5",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      isLoading = false,
      loadingText,
      disabled,
      fullWidth,
      children,
      className = "",
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <motion.button
        ref={ref}
        whileHover={isDisabled ? undefined : { scale: 1.02 }}
        whileTap={isDisabled ? undefined : { scale: 0.97 }}
        transition={{ duration: 0.15 }}
        disabled={isDisabled}
        aria-disabled={isDisabled}
        aria-busy={isLoading}
        className={[
          "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200",
          "focus-visible:outline-2 focus-visible:outline-[#6c63ff] focus-visible:outline-offset-2",
          variantStyles[variant],
          sizeStyles[size],
          fullWidth ? "w-full" : "",
          isDisabled ? "opacity-50 cursor-not-allowed pointer-events-none" : "cursor-pointer",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      >
        {isLoading ? (
          <>
            <Loader2 size={size === "sm" ? 12 : size === "lg" ? 18 : 14} className="animate-spin shrink-0" />
            <span>{loadingText ?? children}</span>
          </>
        ) : (
          children
        )}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
