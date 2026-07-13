import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Check, ChevronRight, ShieldCheck, Star, Truck } from "lucide-react";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/store/product-card";
import { ProductPurchaseActions } from "@/components/store/product-purchase-actions";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency } from "@/lib/utils";
import { getProductBySlug, listCatalogProducts } from "@/server/queries/catalog";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found", robots: { index: false, follow: false } };
  const description = `${product.name} by ${product.brand}. ${product.description}`.slice(0, 155);
  return {
    title: product.name,
    description,
    alternates: { canonical: `/shop/${product.slug}` },
    openGraph: { type: "website", title: product.name, description, url: `/shop/${product.slug}`, images: product.image.startsWith("http") ? [{ url: product.image, alt: product.name }] : undefined },
    twitter: { card: "summary_large_image", title: product.name, description, images: product.image.startsWith("http") ? [product.image] : undefined },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = (await listCatalogProducts({ category: product.category.toLowerCase(), limit: 5 }))
    .filter((item) => item.id !== product.id)
    .slice(0, 4);

  return (
    <div className="container-app py-8">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/shop">Shop</Link><ChevronRight size={14} />
        <span>{product.category}</span><ChevronRight size={14} />
        <span className="text-slate-800 dark:text-slate-200">{product.name}</span>
      </div>

      <div className="mt-7 grid gap-10 lg:grid-cols-2">
        <div className="card grid min-h-[430px] place-items-center bg-white p-8">
          <Image src={product.image} width={520} height={380} alt={product.name} className="max-h-80 w-full object-contain" />
        </div>
        <div className="py-2">
          <StatusBadge status={product.status} />
          <p className="mt-5 text-sm font-bold uppercase tracking-widest text-blue-600">{product.brand} | {product.category}</p>
          <h1 className="mt-2 text-3xl font-black text-slate-900 dark:text-white sm:text-4xl">{product.name}</h1>
          <div className="mt-3 flex items-center gap-2 text-sm">
            <span className="flex items-center gap-1 font-bold"><Star size={17} className="text-amber-500" fill="currentColor" />{product.rating}</span>
            <span className="text-slate-400">|</span><span className="text-slate-500">24 verified reviews</span>
          </div>
          <div className="mt-6 flex items-end gap-3">
            <span className="text-3xl font-black text-slate-900 dark:text-white">{formatCurrency(product.price)}</span>
            {product.previousPrice && <span className="pb-1 text-slate-400 line-through">{formatCurrency(product.previousPrice)}</span>}
          </div>
          <p className="mt-6 leading-7 text-slate-600 dark:text-slate-300">{product.description}</p>
          <ul className="mt-5 grid gap-2 text-sm text-slate-600 dark:text-slate-300">
            <li className="flex gap-2"><Check size={18} className="text-green-600" />Manufacturer-backed quality assurance</li>
            <li className="flex gap-2"><Check size={18} className="text-green-600" />Invoice and warranty documentation included</li>
            <li className="flex gap-2"><Check size={18} className="text-green-600" />Stock verified: {product.stock} unit(s) available</li>
          </ul>
          <ProductPurchaseActions productId={product.id} stock={product.stock} />
          <div className="mt-7 grid gap-3 rounded-2xl bg-slate-100 p-5 sm:grid-cols-2">
            <div className="flex gap-3"><Truck className="text-blue-600" /><div><p className="text-sm font-bold">Delivery updates</p><p className="text-xs text-slate-500">Track every stage</p></div></div>
            <div className="flex gap-3"><ShieldCheck className="text-blue-600" /><div><p className="text-sm font-bold">Safe payment</p><p className="text-xs text-slate-500">Pay now or on delivery</p></div></div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="py-16">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white">You may also like</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div>
        </section>
      )}
    </div>
  );
}
