"use client";

import { Menu, Search, ShoppingCart, UserRound, X, Zap } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { mainNavigation } from "@/config/site";
import { cn } from "@/lib/utils";

function ProductSearch({ mobile = false, onSubmit }: { mobile?: boolean; onSubmit?: () => void }) {
  return (
    <form action="/shop" method="get" onSubmit={onSubmit} className={cn("relative", mobile ? "w-full" : "hidden w-full max-w-xs md:block")}>
      <label htmlFor={mobile ? "mobile-product-search" : "product-search"} className="sr-only">Search products</label>
      <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        id={mobile ? "mobile-product-search" : "product-search"}
        name="q"
        type="search"
        className="input input-with-icon-actions h-10 bg-slate-50 text-sm dark:bg-slate-900"
        placeholder="Search products..."
      />
      <button type="submit" className="absolute right-1 top-1/2 -translate-y-1/2 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-blue-700">
        Go
      </button>
    </form>
  );
}

export function StoreHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    let active = true;
    fetch("/api/cart")
      .then((response) => response.ok ? response.json() : null)
      .then((result) => {
        if (active && result?.data?.items) {
          setCartCount(result.data.items.reduce((sum: number, item: { quantity?: number }) => sum + (item.quantity ?? 0), 0));
        }
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [pathname]);

  const isActive = (href: string) => href === "/" ? pathname === "/" : pathname.startsWith(href);
  const closePanels = () => { setMenuOpen(false); setSearchOpen(false); };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
      <div className="bg-slate-900 py-2 text-center text-xs font-medium text-white dark:bg-black">Free delivery in Kampala on orders above UGX 500,000</div>
      <div className="container-app flex h-18 items-center gap-3">
        <Link href="/" onClick={closePanels} className="flex shrink-0 items-center gap-2 text-lg font-black text-slate-900 dark:text-white">
          <span className="rounded-xl bg-blue-600 p-2 text-white"><Zap size={20} fill="currentColor" /></span>
          <span className="hidden sm:inline">Musema <span className="text-blue-600">Electronics</span></span>
        </Link>

        <nav className="ml-auto hidden items-center gap-1 xl:flex">
          {mainNavigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "relative rounded-lg px-3 py-2 text-sm font-semibold transition",
                isActive(item.href)
                  ? "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                  : "text-slate-600 hover:bg-slate-50 hover:text-blue-600 dark:text-slate-300 dark:hover:bg-slate-800",
              )}
            >
              {item.label}
              {isActive(item.href) && <span className="absolute inset-x-3 -bottom-[17px] h-0.5 rounded-full bg-blue-600" />}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex min-w-0 items-center gap-1 xl:ml-3">
          <ProductSearch />
          <button onClick={() => setSearchOpen((value) => !value)} aria-label="Open product search" className="rounded-lg p-2.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden">
            <Search size={20} />
          </button>
          <ThemeToggle compact />
          <Link href="/account" aria-label="Account" className={cn("rounded-lg p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800", pathname.startsWith("/account") ? "text-blue-600" : "text-slate-600 dark:text-slate-300")}>
            <UserRound size={20} />
          </Link>
          <Link href="/cart" aria-label="Cart" className={cn("relative rounded-lg p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800", pathname === "/cart" ? "text-blue-600" : "text-slate-600 dark:text-slate-300")}>
            <ShoppingCart size={20} />
            {cartCount > 0 && <span className="absolute right-0 top-0 grid size-5 place-items-center rounded-full bg-blue-600 text-[10px] font-bold text-white">{cartCount}</span>}
          </Link>
          <button onClick={() => setMenuOpen((value) => !value)} aria-label="Toggle navigation" aria-expanded={menuOpen} className="rounded-lg p-2.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 xl:hidden">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {searchOpen && <div className="container-app border-t border-slate-100 py-3 dark:border-slate-800 md:hidden"><ProductSearch mobile onSubmit={closePanels} /></div>}
      {menuOpen && (
        <nav className="container-app grid gap-1 border-t border-slate-100 py-3 dark:border-slate-800 xl:hidden">
          {mainNavigation.map((item) => (
            <Link
              onClick={closePanels}
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "rounded-lg px-3 py-2.5 text-sm font-semibold",
                isActive(item.href)
                  ? "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                  : "text-slate-700 hover:bg-blue-50 hover:text-blue-600 dark:text-slate-200 dark:hover:bg-slate-800",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
