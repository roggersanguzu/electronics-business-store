import { AccountNav } from "@/components/account/account-nav";
import { requireUser } from "@/server/auth/session";
import type { Metadata } from "next";
export const metadata:Metadata={robots:{index:false,follow:false}};
export default async function AccountLayout({children}:{children:React.ReactNode}){const user=await requireUser();return <div className="container-app py-10"><div className="mb-7"><p className="text-sm font-bold uppercase tracking-widest text-blue-600">Customer account</p><h1 className="mt-2 text-3xl font-black text-slate-900">My account</h1></div><div className="grid gap-7 lg:grid-cols-[240px_1fr]"><AccountNav name={`${user.firstName} ${user.lastName}`} email={user.email}/><div className="min-w-0">{children}</div></div></div>}
