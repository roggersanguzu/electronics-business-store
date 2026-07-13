import { CreditCard } from "lucide-react";
import { SectionPage } from "@/components/admin/section-page";
import { listPayments } from "@/server/queries/admin";
import { formatCurrency,formatDate } from "@/lib/utils";
export const dynamic="force-dynamic";
export default async function PaymentsPage(){const payments=await listPayments();return <SectionPage title="Payments" description="Verify online payments, delivery collections, and refunds." icon={CreditCard} columns={["Transaction","Order","Customer","Date","Method","Amount","Status"]} rows={payments.map((payment)=>{const order=payment.orderId as unknown as {orderNumber?:string;customerName?:string};return {id:String(payment._id),cells:[payment.transactionRef??String(payment._id),order?.orderNumber??"Not available",order?.customerName??"Not available",formatDate(payment.createdAt),payment.method.replaceAll("_"," "),formatCurrency(payment.amount)],status:payment.status.toLowerCase()}})}/>} 
