"use client";

import { ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AddToCartButton({ productId, quantity = 1, compact = false, disabled = false }: { productId: string; quantity?: number; compact?: boolean; disabled?: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function add() {
    setLoading(true);
    try {
      const response = await fetch("/api/cart", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ productId, quantity }),
      });
      if (response.ok) router.push("/cart");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button onClick={add} disabled={disabled || loading} aria-label="Add to cart" className={compact ? "rounded-xl bg-blue-600 p-2.5 text-white hover:bg-blue-700 disabled:opacity-50" : "btn btn-primary flex-1 disabled:opacity-50"}>
      <ShoppingCart size={compact ? 18 : 19} />
      {!compact && (disabled ? "Out of stock" : loading ? "Adding..." : `Add${quantity > 1 ? ` ${quantity}` : ""} to cart`)}
    </button>
  );
}
