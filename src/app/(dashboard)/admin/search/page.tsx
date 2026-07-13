import { Search } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/admin/page-header";
import { searchAdmin } from "@/server/queries/admin";

export const dynamic = "force-dynamic";

export default async function AdminSearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const results = await searchAdmin(q, 20);

  return (
    <>
      <PageHeader title="Search" description={q ? `Results for \"${q}\"` : "Search products, orders, and customers."} icon={Search} />
      {results.length > 0 ? (
        <div className="grid gap-3">
          {results.map((result) => (
            <Link key={`${result.kind}-${result.id}`} href={result.href} className="card flex items-center justify-between gap-4 p-4 transition hover:border-blue-300 hover:shadow-md">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">{result.kind}</span>
                <h2 className="mt-1 font-bold text-slate-900 dark:text-white">{result.title}</h2>
                <p className="mt-1 text-sm text-slate-500">{result.detail}</p>
              </div>
              <span className="text-sm font-bold text-blue-600">Open</span>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState title={q ? "No matching records" : "Start a search"} message={q ? "Try a product name, SKU, order number, customer name, email, or phone number." : "Use the search bar above to find business records."} />
      )}
    </>
  );
}
