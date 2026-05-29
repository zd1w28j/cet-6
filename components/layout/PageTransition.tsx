"use client";

import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { EASE } from "@/lib/utils";

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <motion.main
      key={pathname}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: EASE }}
      className="mx-auto w-full max-w-3xl flex-1 px-4 pt-4 pb-24 md:pt-20 md:pb-12 animate-fade-in"
    >
      {children}
    </motion.main>
  );
}
