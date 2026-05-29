"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { forwardRef } from "react";

type CardProps = HTMLMotionProps<"div"> & {
  hover?: boolean;
  padding?: "sm" | "md" | "lg";
  children: React.ReactNode;
};

const paddingMap = {
  sm: "p-4",
  md: "p-5",
  lg: "p-6 sm:p-8",
};

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ hover = true, padding = "md", className = "", children, ...props }, ref) => {
    return (
      <motion.div
        ref={ref}
        className={`
          rounded-2xl border border-[#1f1f1f] dark:border-[#1f1f1f]
          border-zinc-200
          bg-[#141414] dark:bg-[#141414]
          bg-white
          ${paddingMap[padding]}
          ${hover ? "hover:border-zinc-600 dark:hover:border-zinc-600 transition-colors" : ""}
          ${className}
        `.trim()}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

Card.displayName = "Card";
export { Card };
