"use client";

import { Bell, Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AdminGlobalSearch } from "@/components/admin/admin-global-search";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const mobileNavigation = [
  ["Dashboard", "/admin"],
  ["Products", "/admin/products"],
  ["Categories", "/admin/categories"],
  ["Inventory", "/admin/inventory"],
  ["Orders", "/admin/orders"],
  ["Customers", "/admin/customers"],
  ["Reports", "/admin/reports"],
  ["Settings", "/admin/settings"],
] as const;

export function AdminHeader({ name, role }: { name: string; role: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const initials = name.split(" ").map((part) => part[0]).join("").slice(0, 2);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex h-20 items-center gap-3 px-5 lg:px-8">
        <button onClick={() => setMenuOpen((value) => !value)} aria-label="Toggle admin menu" aria-expanded={menuOpen} className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden">
          {menuOpen ? <X /> : <Menu />}
        </button>
        <AdminGlobalSearch />
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Link href="/admin/search" aria-label="Search" className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:border-blue-300 hover:text-blue-600 dark:border-slate-700 dark:text-slate-300 md:hidden">
            <Search size={19} />
          </Link>
          <ThemeToggle compact />
          <Link href="/admin/notifications" aria-label="Notifications" className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:border-blue-300 hover:text-blue-600 dark:border-slate-700 dark:text-slate-300">
            <Bell size={19} />
            <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-red-500" />
          </Link>
          <div className="hidden border-l border-slate-200 pl-4 dark:border-slate-700 sm:block">
            <p className="text-sm font-bold text-slate-900 dark:text-white">{name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{role.replaceAll("_", " ")}</p>
          </div>
          <span className="grid size-10 place-items-center rounded-xl bg-blue-100 text-sm font-black text-blue-700 dark:bg-blue-950 dark:text-blue-300">{initials}</span>
        </div>
      </div>

      {menuOpen && (
        <nav className="grid grid-cols-2 gap-2 border-t border-slate-200 p-4 dark:border-slate-800 lg:hidden">
          {mobileNavigation.map(([label, href]) => (
            <Link key={href} href={href} onClick={() => setMenuOpen(false)} className="rounded-lg bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-blue-950">
              {label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
