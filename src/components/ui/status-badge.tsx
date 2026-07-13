import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  available: "bg-green-100 text-green-700",
  "low-stock": "bg-amber-100 text-amber-700",
  "out-of-stock": "bg-red-100 text-red-700",
  pending: "bg-orange-100 text-orange-700",
  verification: "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  processing: "bg-blue-100 text-blue-700",
  shipped: "bg-cyan-100 text-cyan-700",
  delivered: "bg-green-100 text-green-700",
  paid: "bg-green-100 text-green-700",
  active: "bg-green-100 text-green-700",
  failed: "bg-red-100 text-red-700",
  refunded: "bg-slate-100 text-slate-700",
  cancelled: "bg-red-100 text-red-700",
  suspended: "bg-red-100 text-red-700",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "badge capitalize",
        styles[status] ?? "bg-slate-100 text-slate-700",
      )}
    >
      {status.replaceAll("-", " ")}
    </span>
  );
}
