import { ClipboardList } from "lucide-react";
import { SectionPage } from "@/components/admin/section-page";
import { listOrders } from "@/server/queries/orders";
import { formatCurrency, formatDate } from "@/lib/utils";
export const dynamic="force-dynamic";
export default async function OrdersAdminPage(){const orders=await listOrders();return <SectionPage title="Orders" description="Confirm, process, dispatch, and complete customer orders." icon={ClipboardList} columns={["Order","Customer","Placed","Items","Total","Payment","Status"]} rows={orders.map(o=>({id:o.id,cells:[o.id,o.customer,formatDate(o.placedAt),String(o.items),formatCurrency(o.total),o.paymentStatus],status:o.status,href:`/admin/orders/${o.id}`}))}/>}
