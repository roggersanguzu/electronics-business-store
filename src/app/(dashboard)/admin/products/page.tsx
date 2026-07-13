import { ShoppingBag } from "lucide-react";
import { SectionPage } from "@/components/admin/section-page";
import { listCatalogProducts } from "@/server/queries/catalog";
import { formatCurrency } from "@/lib/utils";
export const dynamic="force-dynamic";
export default async function ProductsAdminPage(){const products=await listCatalogProducts({includeInactive:true});return <SectionPage title="Products" description="Manage the complete product catalogue and pricing." icon={ShoppingBag} action="Add product" actionHref="/admin/products/new" columns={["Product","SKU","Category","Price","Stock","Status"]} rows={products.map((p)=>({id:p.id,cells:[p.name,p.sku,p.category,formatCurrency(p.price),String(p.stock)],status:p.status}))}/>}
