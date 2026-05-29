type BadgeVariant = "default" | "success" | "warning" | "accent";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  default:
    "bg-zinc-800 dark:bg-zinc-800 bg-zinc-100 text-zinc-300 dark:text-zinc-300 text-zinc-600",
  success:
    "bg-emerald-500/10 text-emerald-400 dark:text-emerald-400 text-emerald-600",
  warning:
    "bg-amber-500/10 text-amber-400 dark:text-amber-400 text-amber-600",
  accent:
    "bg-blue-500/10 text-blue-400 dark:text-blue-400 text-blue-600",
};

export function Badge({ children, variant = "default", className = "" }: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center rounded-full px-2.5 py-0.5
        text-xs font-medium tracking-wide
        ${variantStyles[variant]}
        ${className}
      `.trim()}
    >
      {children}
    </span>
  );
}
