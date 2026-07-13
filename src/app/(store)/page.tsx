import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  BadgeCheck,
  Headphones,
  Laptop,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Truck,
  Tv,
  Wifi,
} from "lucide-react";
import { ProductCard } from "@/components/store/product-card";
import { HeroDevices } from "@/components/store/hero-devices";
import { listCatalogProducts, listCategories } from "@/server/queries/catalog";

const icons = { computers: Laptop, smartphones: Smartphone, televisions: Tv, audio: Headphones, networking: Wifi };

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Genuine Electronics in Kampala", description: "Shop genuine smartphones, laptops, TVs, audio, networking equipment, and accessories with delivery and support in Kampala, Uganda.", alternates: { canonical: "/" } };
export default async function HomePage() {
  const [categories, products] = await Promise.all([listCategories(), listCatalogProducts({ featured: true, limit: 8 })]);
  return (
    <>
      <section className="overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white">
        <div className="container-app grid items-center gap-6 py-8 sm:py-12 lg:min-h-[570px] lg:grid-cols-2 lg:gap-10 lg:py-16">
          <div className="order-2 lg:order-1">
            <span className="badge bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/30">
              Technology you can trust
            </span>
            <h1 className="mt-6 max-w-2xl text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              The right electronics for every connection.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-300">
              Shop genuine computers, phones, TVs, networking equipment, and
              accessories, with clear prices and dependable local support.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-primary">
                Shop electronics <ArrowRight size={18} />
              </Link>
              <Link
                href="/categories"
                className="btn border border-slate-600 bg-slate-800 text-white hover:bg-slate-700"
              >
                Browse categories
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-5 text-sm text-slate-300">
              <span className="flex items-center gap-2">
                <BadgeCheck size={18} className="text-green-400" />
                Genuine products
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-green-400" />
                Secure payments
              </span>
            </div>
          </div>
          <div className="relative order-1 block w-full min-w-0 lg:order-2"><HeroDevices /></div>
        </div>
      </section>
      <section className="border-b border-slate-200 bg-white">
        <div className="container-app grid gap-6 py-7 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [Truck, "Fast local delivery", "Clear delivery updates"],
            [ShieldCheck, "Secure checkout", "Protected transactions"],
            [RotateCcw, "Easy returns", "Simple warranty support"],
            [Headphones, "Helpful support", "Advice when you need it"],
          ].map(([Icon, title, text]) => {
            const IconEl = Icon as typeof Truck;
            return (
              <div key={title as string} className="flex items-center gap-3">
                <span className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <IconEl size={22} />
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {title as string}
                  </p>
                  <p className="text-xs text-slate-500">{text as string}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      <section className="container-app py-16">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
              Shop by category
            </p>
            <h2 className="mt-2 text-3xl font-black text-slate-900">
              Find what you need
            </h2>
          </div>
          <Link
            href="/categories"
            className="hidden items-center gap-1 text-sm font-bold text-blue-600 sm:flex"
          >
            View all <ArrowRight size={16} />
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => {
              const Icon = icons[category.slug as keyof typeof icons] ?? Laptop;
            return (
              <Link
                key={category.slug}
                href={`/shop?category=${category.slug}`}
                className="card group p-5 text-center hover:border-blue-300"
              >
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white">
                  <Icon size={27} />
                </span>
                <h3 className="mt-4 text-sm font-bold text-slate-900">
                  {category.name}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {category.count} items
                </p>
              </Link>
            );
          })}
        </div>
      </section>
      <section className="bg-white py-16">
        <div className="container-app">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                Customer favourites
              </p>
              <h2 className="mt-2 text-3xl font-black text-slate-900">
                Featured electronics
              </h2>
            </div>
            <Link
              href="/shop"
              className="hidden items-center gap-1 text-sm font-bold text-blue-600 sm:flex"
            >
              Shop all <ArrowRight size={16} />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products
              .filter((p) => p.featured)
              .map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
          </div>
        </div>
      </section>
      <section className="container-app py-16">
        <div className="overflow-hidden rounded-3xl bg-blue-600 px-6 py-12 text-white sm:px-12">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-widest text-blue-100">
              Business solutions
            </p>
            <h2 className="mt-3 text-3xl font-black">
              Equipping an office or organisation?
            </h2>
            <p className="mt-3 text-blue-100">
              Get practical advice, consolidated invoices, and tailored
              quotations for computers, networking, and office electronics.
            </p>
            <Link href="/contact" className="btn mt-6 bg-white text-blue-700">
              Request a quotation <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
