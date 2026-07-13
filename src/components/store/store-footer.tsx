import Link from "next/link";
import { Globe2, Mail, MapPin, MessageCircle, Phone, Zap } from "lucide-react";
import { siteConfig } from "@/config/site";

export function StoreFooter() {
  return (
    <footer className="mt-auto bg-slate-900 text-slate-300">
      <div className="container-app grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 font-black text-white"><Zap size={20} className="text-blue-400" fill="currentColor" />{siteConfig.name}</div>
          <p className="mt-4 text-sm leading-6 text-slate-400">Reliable electronics, honest advice, and dependable after-sales support for homes and businesses.</p>
          <div className="mt-4 flex gap-2"><span className="rounded-lg bg-slate-800 p-2"><Globe2 size={17} /></span><span className="rounded-lg bg-slate-800 p-2"><MessageCircle size={17} /></span></div>
        </div>
        <div><h3 className="font-bold text-white">Shop</h3><div className="mt-4 grid gap-3 text-sm"><Link href="/shop">All products</Link><Link href="/categories">Categories</Link><Link href="/shop?featured=true">Featured offers</Link><Link href="/track-order">Track an order</Link></div></div>
        <div><h3 className="font-bold text-white">Customer care</h3><div className="mt-4 grid gap-3 text-sm"><Link href="/contact">Contact us</Link><Link href="/about">About Musema</Link><Link href="/policies/delivery">Delivery policy</Link><Link href="/policies/returns">Returns & warranty</Link></div></div>
        <div><h3 className="font-bold text-white">Get in touch</h3><div className="mt-4 grid gap-3 text-sm"><span className="flex gap-2"><MapPin size={17} className="shrink-0 text-blue-400" />{siteConfig.address}</span><span className="flex gap-2"><Phone size={17} className="text-blue-400" />{siteConfig.phone}</span><span className="flex gap-2"><Mail size={17} className="text-blue-400" />{siteConfig.email}</span></div></div>
      </div>
      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">Copyright {new Date().getFullYear()} Musema Electronics. All rights reserved.</div>
    </footer>
  );
}
