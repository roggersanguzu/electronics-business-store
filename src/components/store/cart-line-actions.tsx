"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function CartLineActions({ productId, quantity, maximum }: { productId: string; quantity: number; maximum: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function update(nextQuantity: number) {
    setBusy(true);
    try {
      const response = await fetch("/api/cart", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ productId, quantity: nextQuantity }),
      });
      if (response.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 flex items-center gap-4">
      <div className="flex items-center rounded-lg border border-slate-300 dark:border-slate-700">
        <button type="button" onClick={() => update(quantity - 1)} disabled={busy || quantity <= 1} className="p-2 disabled:opacity-40" aria-label="Decrease quantity"><Minus size={14} /></button>
        <span className="min-w-8 text-center text-sm font-bold">{quantity}</span>
        <button type="button" onClick={() => update(quantity + 1)} disabled={busy || quantity >= Math.min(maximum, 50)} className="p-2 disabled:opacity-40" aria-label="Increase quantity"><Plus size={14} /></button>
      </div>
      <button type="button" onClick={() => update(0)} disabled={busy} className="flex items-center gap-1 text-xs font-semibold text-red-600 disabled:opacity-40"><Trash2 size={14} />Remove</button>
    </div>
  );
}
