import { ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { CartLineActions } from "@/components/store/cart-line-actions";
import { EmptyState } from "@/components/ui/empty-state";
import { formatCurrency } from "@/lib/utils";
import { getCartView } from "@/server/services/cart-service";

export const metadata = { title: "Shopping Cart", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function CartPage() {
  const sessionId = (await cookies()).get("musema_cart")?.value;
  const cart = await getCartView(sessionId);

  if (!cart.items.length) {
    return <div className="container-app py-12"><EmptyState title="Your cart is empty" message="Browse the catalogue and add the electronics you need." /><div className="mt-5 text-center"><Link href="/shop" className="btn btn-primary">Start shopping</Link></div></div>;
  }

  return (
    <div className="container-app py-10">
      <h1 className="text-3xl font-black text-slate-900 dark:text-white">Your cart <span className="text-lg font-medium text-slate-400">({cart.items.length} items)</span></h1>
      <div className="mt-8 grid gap-7 lg:grid-cols-[1fr_380px]">
        <div className="card divide-y divide-slate-200 dark:divide-slate-700">
          {cart.items.map(({ product, quantity, lineTotal }) => (
            <div key={product.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <div className="grid size-28 shrink-0 place-items-center rounded-xl bg-slate-50 p-3"><Image src={product.image} alt={product.name} width={110} height={80} className="max-h-20 object-contain" /></div>
              <div className="flex-1">
                <p className="text-xs font-bold uppercase tracking-wide text-blue-600">{product.brand}</p>
                <Link href={`/shop/${product.slug}`} className="font-bold text-slate-900 hover:text-blue-600 dark:text-white">{product.name}</Link>
                <p className="mt-1 text-xs text-green-600">{product.stock} currently available</p>
                <CartLineActions productId={product.id} quantity={quantity} maximum={product.stock + quantity} />
              </div>
              <p className="font-black text-slate-900 dark:text-white">{formatCurrency(lineTotal)}</p>
            </div>
          ))}
        </div>
        <aside className="card h-fit p-6">
          <h2 className="text-lg font-black text-slate-900 dark:text-white">Order summary</h2>
          <div className="mt-5 grid gap-3 border-b border-slate-200 pb-5 text-sm dark:border-slate-700">
            <div className="flex justify-between text-slate-600 dark:text-slate-300"><span>Subtotal</span><span>{formatCurrency(cart.subtotal)}</span></div>
            <div className="flex justify-between text-slate-600 dark:text-slate-300"><span>Delivery</span><span className="font-bold text-green-600">Calculated at checkout</span></div>
          </div>
          <div className="flex justify-between py-5 text-lg font-black"><span>Total</span><span>{formatCurrency(cart.subtotal)}</span></div>
          <Link href="/checkout" className="btn btn-primary w-full">Proceed to checkout</Link>
          <Link href="/shop" className="btn btn-secondary mt-3 w-full">Continue shopping</Link>
          <p className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500"><ShieldCheck size={16} className="text-green-600" />Your checkout is secure</p>
        </aside>
      </div>
    </div>
  );
}
