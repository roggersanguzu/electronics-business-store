import { PackageOpen } from "lucide-react";

export function EmptyState({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <span className="mb-4 rounded-full bg-blue-50 p-4 text-blue-600">
        <PackageOpen size={28} />
      </span>
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      <p className="mt-2 max-w-md text-sm text-slate-500">{message}</p>
    </div>
  );
}
