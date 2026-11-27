"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { navLinks } from "@/config/store";
import { cn } from "@/lib/utils";

export function Header({ storeName }: { storeName: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-sand-200 bg-paper/95 backdrop-blur-sm">
      <div className="container-page flex h-16 items-center justify-between gap-6 sm:h-20">
        <Link href="/" className="font-display text-[1.7rem] leading-none tracking-tight sm:text-3xl">
          {storeName}
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={cn("border-b-2 border-transparent py-1 text-[0.95rem] transition-colors hover:text-accent", isActive(l.href) && "border-accent font-semibold")}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Desktop: Browse + Admin Login */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link href="/collections" className="btn btn-dark">Browse Collection</Link>
          <Link href="/admin/login" className="btn btn-line">Admin Login</Link>
        </div>

        <button
          type="button"
          className="-mr-2 p-2 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="border-t border-sand-200 bg-paper lg:hidden">
          <div className="container-page flex flex-col py-3">
            {navLinks.map((l) => (
              <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? "page" : undefined} className={cn("border-b border-sand-200 py-4 font-display text-2xl", isActive(l.href) && "text-accent")}>
                {l.label}
              </Link>
            ))}
            <div className="mt-4 flex flex-col gap-3 pb-5">
              <Link href="/collections" className="btn btn-dark">Browse Collection</Link>
              <Link href="/admin/login" className="btn btn-line">Admin Login</Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
