"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "./ThemeProvider";
import type { SVGProps } from "react";

// ---- SVG Icons (inline for zero-dependency) ----

function IconHome(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} {...props}>
      <path d="M3 12l9-9 9 9" />
      <path d="M5 10v9a1 1 0 001 1h3v-5h6v5h3a1 1 0 001-1v-9" />
    </svg>
  );
}

function IconTrainer(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} {...props}>
      <path d="M12 5v14M5 12h14" />
      <circle cx="12" cy="5" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="12" cy="19" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconReview(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} {...props}>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}

function IconBank(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} {...props}>
      <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" />
    </svg>
  );
}

function IconTemplates(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} {...props}>
      <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
      <line x1="8" y1="7" x2="16" y2="7" />
      <line x1="8" y1="11" x2="14" y2="11" />
    </svg>
  );
}

function IconSun(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function IconMoon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} {...props}>
      <path d="M21 12.79A9 9 0 1111.21 3a7 7 0 109.79 9.79z" />
    </svg>
  );
}

// ---- Nav Items ----

interface NavItem {
  href: string;
  label: string;
  Icon: React.FC<SVGProps<SVGSVGElement>>;
}

const navItems: NavItem[] = [
  { href: "/", label: "Today", Icon: IconHome },
  { href: "/trainer", label: "Trainer", Icon: IconTrainer },
  { href: "/review", label: "Review", Icon: IconReview },
  { href: "/bank", label: "Bank", Icon: IconBank },
  { href: "/templates", label: "Templates", Icon: IconTemplates },
];

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggle } = useTheme();

  return (
    <>
      {/* ---- Mobile: Bottom Tab Bar ---- */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#1f1f1f] dark:border-[#1f1f1f] border-zinc-200 bg-[#0a0a0a]/90 dark:bg-[#0a0a0a]/90 bg-white/90 backdrop-blur-xl md:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-around px-2 pb-safe">
          {navItems.map((item) => {
            const active = item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative flex flex-col items-center gap-0.5 py-2 px-3"
              >
                <item.Icon
                  className={`h-5 w-5 transition-colors ${
                    active
                      ? "text-white dark:text-white text-zinc-900"
                      : "text-zinc-600 dark:text-zinc-600 text-zinc-400"
                  }`}
                />
                <span
                  className={`text-[10px] font-medium transition-colors ${
                    active
                      ? "text-white dark:text-white text-zinc-900"
                      : "text-zinc-600 dark:text-zinc-600 text-zinc-400"
                  }`}
                >
                  {item.label}
                </span>
                {active && (
                  <motion.div
                    layoutId="nav-indicator-mobile"
                    className="absolute -top-px left-1/4 right-1/4 h-0.5 rounded-full bg-white dark:bg-white bg-zinc-900"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* ---- Desktop: Top Nav ---- */}
      <header className="fixed top-0 left-0 right-0 z-50 hidden border-b border-[#1f1f1f] dark:border-[#1f1f1f] border-zinc-200 bg-[#0a0a0a]/80 dark:bg-[#0a0a0a]/80 bg-white/80 backdrop-blur-xl md:block">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-lg font-bold tracking-tight text-white dark:text-white text-zinc-900">
              CET-6 Sprint
            </span>
            <span className="rounded-md bg-zinc-800 dark:bg-zinc-800 bg-zinc-200 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400">
              10D
            </span>
          </Link>

          <div className="flex items-center gap-1">
            {navItems.map((item) => {
              const active = item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "text-white dark:text-white text-zinc-900"
                      : "text-zinc-500 dark:text-zinc-500 text-zinc-400 hover:text-zinc-300 dark:hover:text-zinc-300 hover:text-zinc-600"
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.div
                      layoutId="nav-indicator-desktop"
                      className="absolute inset-0 rounded-lg bg-zinc-800 dark:bg-zinc-800 bg-zinc-100 -z-10"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
            <button
              onClick={toggle}
              className="ml-2 rounded-lg p-1.5 text-zinc-500 dark:text-zinc-500 text-zinc-400 hover:text-zinc-300 dark:hover:text-zinc-300 hover:text-zinc-600 hover:bg-zinc-800 dark:hover:bg-zinc-800 hover:bg-zinc-100 transition-colors"
              aria-label="Toggle theme"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={theme}
                  initial={{ y: -10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 10, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {theme === "dark" ? (
                    <IconSun className="h-4 w-4" />
                  ) : (
                    <IconMoon className="h-4 w-4" />
                  )}
                </motion.div>
              </AnimatePresence>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
