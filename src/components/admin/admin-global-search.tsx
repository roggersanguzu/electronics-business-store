"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { AdminSearchResult } from "@/server/queries/admin";

export function AdminGlobalSearch() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<AdminSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function closeOnOutsideClick(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  useEffect(() => {
    const normalizedQuery = query.trim();
    if (normalizedQuery.length < 2) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/admin/search?q=${encodeURIComponent(normalizedQuery)}`, { signal: controller.signal });
        const payload = response.ok ? await response.json() : { data: [] };
        setResults(payload.data ?? []);
        setOpen(true);
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) setResults([]);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedQuery = query.trim();
    if (!normalizedQuery) return;
    setOpen(false);
    router.push(`/admin/search?q=${encodeURIComponent(normalizedQuery)}`);
  }

  return (
    <div ref={containerRef} className="relative hidden max-w-lg flex-1 md:block">
      <form onSubmit={submit} role="search">
        <label htmlFor="admin-global-search" className="sr-only">Search administration records</label>
        <Search size={18} className="pointer-events-none absolute left-3 top-2.5 text-slate-400" />
        <input
          id="admin-global-search"
          value={query}
          onChange={(event) => {
            const value = event.target.value;
            setQuery(value);
            if (value.trim().length < 2) {
              setResults([]);
              setLoading(false);
              setOpen(false);
            }
          }}
          onFocus={() => query.trim().length >= 2 && setOpen(true)}
          className="input input-with-icon h-10 bg-slate-50 pr-10 text-sm dark:bg-slate-950"
          placeholder="Search orders, products, or customers..."
          autoComplete="off"
        />
        {query && (
          <button type="button" onClick={() => { setQuery(""); setResults([]); setOpen(false); }} aria-label="Clear search" className="absolute right-2 top-2 rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-white">
            <X size={16} />
          </button>
        )}
      </form>

      {open && (
        <div className="absolute inset-x-0 top-12 z-50 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
          {loading ? (
            <p className="p-4 text-sm text-slate-500">Searching...</p>
          ) : results.length > 0 ? (
            <>
              <div className="max-h-80 overflow-y-auto p-2">
                {results.map((result) => (
                  <Link key={`${result.kind}-${result.id}`} href={result.href} onClick={() => setOpen(false)} className="flex items-center justify-between gap-4 rounded-lg px-3 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold text-slate-900 dark:text-white">{result.title}</span>
                      <span className="block truncate text-xs text-slate-500">{result.detail}</span>
                    </span>
                    <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-blue-600">{result.kind}</span>
                  </Link>
                ))}
              </div>
              <button type="button" onClick={() => { setOpen(false); router.push(`/admin/search?q=${encodeURIComponent(query.trim())}`); }} className="w-full border-t border-slate-200 px-4 py-3 text-left text-sm font-bold text-blue-600 hover:bg-blue-50 dark:border-slate-700 dark:hover:bg-slate-800">
                View all results
              </button>
            </>
          ) : (
            <p className="p-4 text-sm text-slate-500">No matching records found.</p>
          )}
        </div>
      )}
    </div>
  );
}
