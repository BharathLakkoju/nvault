"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/lib/auth-store";
import { Logo } from "@/components/marketing/logo";
import { marketingNav } from "@/lib/site";
import { cn } from "@/lib/cn";

export function SiteHeader() {
  const status = useAuthStore((s) => s.status);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === "/";
  // Transparent over the bright print until the user scrolls or opens the menu.
  // Chrome stays navy/orange on the hero regardless of theme — the backdrop is
  // always a light illustration.
  const cinematic = isHome && !scrolled && !open;

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!isHome) {
      setScrolled(false);
      return;
    }
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  const authenticated = status === "authenticated";
  const primaryHref = authenticated ? "/dashboard" : "/register";
  const primaryLabel = authenticated ? "Open dashboard" : "Get started";

  return (
    <header
      className={cn(
        "z-40 border-b transition-colors duration-300",
        isHome ? "fixed inset-x-0 top-0" : "sticky top-0",
        cinematic
          ? "border-transparent bg-transparent"
          : "border-line bg-canvas/85 backdrop-blur",
      )}
    >
      <nav className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6" aria-label="Main">
        <Link href="/" className="focus-ring rounded" aria-label="nvault home">
          <Logo className={cinematic ? "text-[#ffffff]" : "text-[#071433]"} />
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {marketingNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "focus-ring rounded-md px-3 py-1.5 text-sm",
                cinematic
                  ? pathname === item.href
                    ? "font-bold text-[#ffffff]"
                    : "font-semibold text-[#ffffff] hover:text-accent-700"
                  : pathname === item.href
                    ? "text-ink"
                    : "text-muted hover:text-ink",
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {!authenticated && (
            <Link
              href="/login"
              className={cn(
                "focus-ring hidden rounded-md px-3 py-1.5 text-sm sm:inline-flex",
                cinematic ? "font-semibold text-[#ffffff]" : "text-muted hover:text-ink",
              )}
            >
              Log in
            </Link>
          )}
          <Link
            href={primaryHref}
            className={cn(
              "focus-ring hidden rounded-md px-3.5 py-1.5 text-sm font-semibold sm:inline-flex",
              cinematic
                ? "bg-[#F25416] text-[#FFF8EE] shadow-paper hover:bg-[#D84010]"
                : "bg-accent-500 text-cream hover:bg-accent-600",
            )}
          >
            {primaryLabel}
          </Link>

          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className={cn(
              "focus-ring inline-flex h-9 w-9 items-center justify-center rounded-md md:hidden",
              cinematic ? "text-[#071433] hover:bg-[#071433]/8" : "text-muted hover:bg-surface-2",
            )}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
            </svg>
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-line px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {marketingNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "focus-ring rounded-md px-3 py-2 text-sm",
                  pathname === item.href ? "bg-surface-2 text-ink" : "text-ink/80 hover:bg-surface-2",
                )}
              >
                {item.label}
              </Link>
            ))}
            <div className="my-1 h-px bg-line" />
            {!authenticated && (
              <Link href="/login" className="focus-ring rounded-md px-3 py-2 text-sm text-ink/80 hover:bg-surface-2">
                Log in
              </Link>
            )}
            <Link
              href={primaryHref}
              className="focus-ring rounded-md bg-[#F25416] px-3 py-2 text-center text-sm font-semibold text-[#FFF8EE] hover:bg-[#D84010]"
            >
              {primaryLabel}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
