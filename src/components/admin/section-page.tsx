"use client";

import { Bell, Boxes, ClipboardList, CreditCard, Download, FileText, Search, ShieldCheck, ShoppingBag, Tags, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { PageHeader } from "./page-header";
import { StatusBadge } from "@/components/ui/status-badge";

export type TableRow = { id: string; cells: string[]; status?: string; href?: string };

const pageSize = 10;
const sectionIcons: Record<string, LucideIcon> = {
  administrators: ShieldCheck,
  audit: ShieldCheck,
  categories: Tags,
  customers: Users,
  inventory: Boxes,
  invoices: FileText,
  notifications: Bell,
  orders: ClipboardList,
  payments: CreditCard,
  products: ShoppingBag,
};

function escapeCsvCell(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}

export function SectionPage({ title, description, iconName, action, actionHref, columns, rows }: {
  title: string;
  description: string;
  iconName: keyof typeof sectionIcons;
  action?: string;
  actionHref?: string;
  columns: string[];
  rows: TableRow[];
}) {
  const Icon = sectionIcons[iconName];
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const statuses = useMemo(() => [...new Set(rows.map((row) => row.status).filter(Boolean) as string[])].sort(), [rows]);
  const filteredRows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesQuery = !normalizedQuery || [...row.cells, row.status ?? ""].some((cell) => cell.toLowerCase().includes(normalizedQuery));
      const matchesStatus = status === "all" || row.status === status;
      return matchesQuery && matchesStatus;
    });
  }, [query, rows, status]);
  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleRows = filteredRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const hasActions = rows.some((row) => Boolean(row.href));

  function updateQuery(value: string) {
    setQuery(value);
    setPage(1);
  }

  function updateStatus(value: string) {
    setStatus(value);
    setPage(1);
  }

  function exportRows() {
    const data = [
      columns,
      ...filteredRows.map((row) => row.status ? [...row.cells, row.status] : row.cells),
    ];
    const csv = data.map((row) => row.map(escapeCsvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${title.toLowerCase().replaceAll(" ", "-")}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <PageHeader title={title} description={description} icon={Icon} action={action} actionHref={actionHref} />
      <section className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row dark:border-slate-700">
          <label className="relative flex-1">
            <span className="sr-only">Search {title.toLowerCase()}</span>
            <Search size={17} className="pointer-events-none absolute left-3 top-3 text-slate-400" />
            <input value={query} onChange={(event) => updateQuery(event.target.value)} className="input input-with-icon h-10 text-sm" placeholder={`Search ${title.toLowerCase()}...`} />
          </label>
          <label>
            <span className="sr-only">Filter by status</span>
            <select value={status} onChange={(event) => updateStatus(event.target.value)} className="input h-10 min-w-40 py-2 text-sm">
              <option value="all">All statuses</option>
              {statuses.map((item) => <option key={item} value={item}>{item.replaceAll("-", " ").replaceAll("_", " ")}</option>)}
            </select>
          </label>
          <button type="button" onClick={exportRows} disabled={filteredRows.length === 0} className="btn btn-secondary h-10 min-h-10 disabled:cursor-not-allowed disabled:opacity-50">
            <Download size={16} />Export CSV
          </button>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead><tr>{columns.map((column) => <th key={column}>{column}</th>)}{hasActions && <th>Actions</th>}</tr></thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr key={row.id}>
                  {row.cells.map((cell, index) => <td key={`${row.id}-${index}`} className={index === 0 ? "font-bold text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-300"}>{cell}</td>)}
                  {row.status && <td><StatusBadge status={row.status} /></td>}
                  {hasActions && <td>{row.href ? <Link href={row.href} className="text-sm font-bold text-blue-600 hover:text-blue-700">Open</Link> : <span className="text-slate-400">Not available</span>}</td>}
                </tr>
              ))}
              {visibleRows.length === 0 && <tr><td colSpan={columns.length + (hasActions ? 1 : 0)} className="py-10 text-center text-slate-500">No matching records found.</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 p-4 text-xs text-slate-500 dark:border-slate-700">
          <span>Showing {visibleRows.length} of {filteredRows.length} records</span>
          <div className="flex items-center gap-2">
            <button type="button" disabled={currentPage === 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="btn btn-secondary h-8 min-h-8 px-3 text-xs disabled:cursor-not-allowed disabled:opacity-50">Previous</button>
            <span>Page {currentPage} of {pageCount}</span>
            <button type="button" disabled={currentPage === pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))} className="btn btn-secondary h-8 min-h-8 px-3 text-xs disabled:cursor-not-allowed disabled:opacity-50">Next</button>
          </div>
        </div>
      </section>
    </>
  );
}
