import { AdminHeader } from "@/components/admin/admin-header";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { requireAdmin } from "@/server/auth/session";
import type { Metadata } from "next";
export const metadata:Metadata={title:{default:"Administration",template:"%s | Musema Administration"},robots:{index:false,follow:false,nocache:true}};
export default async function DashboardLayout({children}:{children:React.ReactNode}){const user=await requireAdmin();return <div className="min-h-screen bg-slate-50"><AdminSidebar/><div className="lg:pl-64"><AdminHeader name={`${user.firstName} ${user.lastName}`} role={user.role}/><main className="p-5 lg:p-8">{children}</main></div></div>}
