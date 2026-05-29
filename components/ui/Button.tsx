"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { forwardRef } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "success" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-white dark:bg-white bg-zinc-900 text-black dark:text-black text-white hover:bg-zinc-200 dark:hover:bg-zinc-200 hover:bg-zinc-700",
  secondary:
    "bg-[#141414] dark:bg-[#141414] bg-zinc-100 border border-[#1f1f1f] dark:border-[#1f1f1f] border-zinc-200 text-zinc-200 dark:text-zinc-200 text-zinc-700 hover:bg-zinc-800 dark:hover:bg-zinc-800 hover:bg-zinc-200",
  ghost:
    "text-zinc-400 dark:text-zinc-400 text-zinc-500 hover:text-zinc-200 dark:hover:text-zinc-200 hover:text-zinc-700 hover:bg-zinc-800 dark:hover:bg-zinc-800 hover:bg-zinc-100",
  success:
    "bg-emerald-500 text-white hover:bg-emerald-600",
  danger:
    "bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs rounded-lg",
  md: "h-10 px-4 text-sm rounded-xl",
  lg: "h-12 px-6 text-base rounded-xl",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { variant = "primary", size = "md", loading = false, className = "", children, ...props },
    ref
  ) => {
    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: 0.97 }}
        whileHover={{ scale: 1.01 }}
        className={`
          inline-flex items-center justify-center gap-2
          font-medium tracking-tight
          transition-colors duration-150
          disabled:opacity-40 disabled:cursor-not-allowed
          ${variantStyles[variant]}
          ${sizeStyles[size]}
          ${className}
        `.trim()}
        disabled={loading || props.disabled}
        {...props}
      >
        {loading && (
          <svg
            className="h-4 w-4 animate-spin"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        )}
        {children}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
export { Button };
