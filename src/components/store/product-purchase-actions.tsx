"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { AddToCartButton } from "@/components/store/add-to-cart-button";
import { WishlistButton } from "@/components/store/wishlist-button";

export function ProductPurchaseActions({ productId, stock }: { productId: string; stock: number }) {
  const [quantity, setQuantity] = useState(1);
  const maximum = Math.max(1, Math.min(stock, 50));

  return (
    <div className="mt-7 flex flex-wrap gap-3">
      <div className="flex items-center rounded-xl border border-slate-300 dark:border-slate-700">
        <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} disabled={quantity === 1} className="p-3 disabled:opacity-40" aria-label="Decrease quantity"><Minus size={17} /></button>
        <span className="min-w-10 text-center font-bold">{quantity}</span>
        <button type="button" onClick={() => setQuantity((value) => Math.min(maximum, value + 1))} disabled={quantity >= maximum} className="p-3 disabled:opacity-40" aria-label="Increase quantity"><Plus size={17} /></button>
      </div>
      <AddToCartButton productId={productId} quantity={quantity} disabled={stock <= 0} />
      <WishlistButton productId={productId} />
    </div>
  );
}
