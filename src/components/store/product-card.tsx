import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import type { Product } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/status-badge";
import { AddToCartButton } from "@/components/store/add-to-cart-button";
import { WishlistButton } from "@/components/store/wishlist-button";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="group card overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative grid aspect-[4/3] place-items-center bg-slate-50 p-7">
        <StatusBadge status={product.status} />
        <WishlistButton productId={product.id} floating />
        <Image src={product.image} width={220} height={160} alt={product.name} className="h-36 w-full object-contain transition duration-300 group-hover:scale-105" />
      </div>
      <div className="p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">{product.category} | {product.brand}</p>
        <Link href={`/shop/${product.slug}`}><h3 className="mt-1 line-clamp-2 min-h-12 font-bold text-slate-900 hover:text-blue-600">{product.name}</h3></Link>
        <div className="mt-2 flex items-center gap-1 text-xs text-slate-500"><Star size={14} fill="#F59E0B" className="text-amber-500" />{product.rating} rating</div>
        <div className="mt-4 flex items-end justify-between gap-3">
          <div><p className="font-black text-slate-900">{formatCurrency(product.price)}</p>{product.previousPrice && <p className="text-xs text-slate-400 line-through">{formatCurrency(product.previousPrice)}</p>}</div>
          <AddToCartButton productId={product.id} compact disabled={product.stock <= 0} />
        </div>
      </div>
    </article>
  );
}
