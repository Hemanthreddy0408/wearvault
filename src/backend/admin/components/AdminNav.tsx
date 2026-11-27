"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/enquiries", label: "Enquiries" },
];

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }
  return (
    <header className="border-b border-sand-200 bg-charcoal text-paper">
      <div className="container-page flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-3">
        <nav aria-label="Admin" className="flex flex-wrap gap-x-6 gap-y-1">
          {links.map((l) => {
            const on = l.href === "/admin" ? pathname === "/admin" : pathname.startsWith(l.href);
            return <Link key={l.href} href={l.href} aria-current={on ? "page" : undefined} className={cn("border-b-2 border-transparent py-1.5 text-sm hover:text-white", on ? "border-paper font-semibold" : "text-sand-300")}>{l.label}</Link>;
          })}
        </nav>
        <div className="flex items-center gap-5 text-sm">
          <Link href="/" target="_blank" className="text-sand-300 hover:text-white">View site</Link>
          <button onClick={logout} className="flex items-center gap-1.5 text-sand-300 hover:text-white"><LogOut size={15} />Sign out</button>
        </div>
      </div>
    </header>
  );
}
