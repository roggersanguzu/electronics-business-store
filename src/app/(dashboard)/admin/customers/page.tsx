import { Users } from "lucide-react";
import { SectionPage } from "@/components/admin/section-page";
import { listCustomers } from "@/server/queries/admin";
import { formatDate } from "@/lib/utils";
export const dynamic="force-dynamic";
export default async function CustomersPage(){const customers=await listCustomers();return <SectionPage title="Customers" description="Review customer accounts and account status." icon={Users} columns={["Customer","Email","Phone","Joined","Status"]} rows={customers.map((customer)=>({id:String(customer._id),cells:[`${customer.firstName} ${customer.lastName}`,customer.email,customer.phone??"Not provided",formatDate(customer.createdAt)],status:customer.status.toLowerCase()}))}/>}
