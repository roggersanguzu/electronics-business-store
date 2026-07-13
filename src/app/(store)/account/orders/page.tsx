import Link from "next/link";
import { requireUser } from "@/server/auth/session";
import { listOrders } from "@/server/queries/orders";
import { formatCurrency,formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/status-badge";
export const dynamic="force-dynamic";
export default async function OrdersPage(){const user=await requireUser();const orders=await listOrders({userId:user.id});return <div className="card overflow-hidden"><div className="border-b border-slate-200 p-5"><h2 className="text-xl font-black">Order history</h2><p className="mt-1 text-sm text-slate-500">Review purchases and follow delivery progress.</p></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Order</th><th>Placed</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead><tbody>{orders.map((order)=><tr key={order.id}><td><Link href={`/account/orders/${order.id}`} className="font-bold text-blue-600">{order.id}</Link></td><td>{formatDate(order.placedAt)}</td><td>{order.items}</td><td>{formatCurrency(order.total)}</td><td><StatusBadge status={order.paymentStatus}/></td><td><StatusBadge status={order.status}/></td></tr>)}</tbody></table></div></div>}
