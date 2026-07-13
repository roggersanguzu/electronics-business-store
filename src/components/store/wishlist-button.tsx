"use client";

import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function WishlistButton({ productId, floating = false }: { productId: string; floating?: boolean }) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    const nextSaved = !saved;
    try {
      const response = await fetch("/api/account/wishlist", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ productId, saved: nextSaved }),
      });
      if (response.status === 401) {
        router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }
      if (response.ok) setSaved(nextSaved);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      aria-pressed={saved}
      className={cn(
        "rounded-xl text-slate-500 transition hover:text-red-500 disabled:opacity-50",
        floating ? "absolute right-3 top-3 bg-white p-2 shadow-sm dark:bg-slate-800" : "btn btn-secondary px-4",
        saved && "text-red-500",
      )}
    >
      <Heart size={floating ? 18 : 19} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
