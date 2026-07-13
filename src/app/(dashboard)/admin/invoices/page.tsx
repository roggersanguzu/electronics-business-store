import { FileText } from "lucide-react";
import { SectionPage } from "@/components/admin/section-page";
import { listInvoices } from "@/server/queries/admin";
import { formatCurrency,formatDate } from "@/lib/utils";
export const dynamic="force-dynamic";
export default async function InvoicesPage(){const invoices=await listInvoices();return <SectionPage title="Invoices" description="Generate, issue, download, and reconcile sales invoices." icon={FileText} columns={["Invoice","Order","Customer","Issued","Amount","Status"]} rows={invoices.map((invoice)=>{const order=invoice.orderId as unknown as {orderNumber?:string;customerName?:string;total?:number};return {id:String(invoice._id),cells:[invoice.invoiceNumber,order?.orderNumber??"Not available",order?.customerName??"Not available",invoice.issuedAt?formatDate(invoice.issuedAt):"Not issued",formatCurrency(order?.total??0)],status:invoice.status.toLowerCase()}})}/>} 
