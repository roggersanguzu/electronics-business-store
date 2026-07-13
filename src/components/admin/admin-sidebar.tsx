"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Bell, Boxes, ClipboardList, CreditCard, FileText, LayoutDashboard, LogOut, Settings, ShieldCheck, ShoppingBag, Tags, Users, UserStar, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const sections=[
  {label:"Overview",items:[["Dashboard","/admin",LayoutDashboard]]},
  {label:"Commerce",items:[["Products","/admin/products",ShoppingBag],["Categories","/admin/categories",Tags],["Inventory","/admin/inventory",Boxes],["Orders","/admin/orders",ClipboardList],["Payments","/admin/payments",CreditCard],["Invoices","/admin/invoices",FileText]]},
  {label:"People",items:[["Customers","/admin/customers",Users],["Administrators","/admin/administrators",UserStar]]},
  {label:"Intelligence",items:[["Reports","/admin/reports",BarChart3],["Notifications","/admin/notifications",Bell],["Audit logs","/admin/audit-logs",ShieldCheck]]},
  {label:"System",items:[["Settings","/admin/settings",Settings]]},
] as const;

export function AdminSidebar(){const pathname=usePathname();return <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-slate-800 text-white lg:flex"><Link href="/admin" className="flex h-20 items-center gap-2 border-b border-slate-700 px-6 text-lg font-black"><span className="rounded-xl bg-blue-600 p-2"><Zap size={19} fill="currentColor"/></span>Musema Admin</Link><nav className="flex-1 overflow-y-auto px-3 py-5">{sections.map(section=><div key={section.label} className="mb-5"><p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-500">{section.label}</p>{section.items.map(([label,href,Icon])=>{const active=href==="/admin"?pathname===href:pathname.startsWith(href);return <Link key={href} href={href} className={cn("mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition",active?"bg-blue-600 text-white":"text-slate-300 hover:bg-slate-700 hover:text-white")}><Icon size={18}/>{label}</Link>})}</div>)}</nav><div className="border-t border-slate-700 p-3"><form action="/api/auth/logout" method="post"><button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-700"><LogOut size={18}/>Sign out</button></form></div></aside>}
