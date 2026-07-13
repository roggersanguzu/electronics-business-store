import { SectionPage } from "@/components/admin/section-page";
import { listCatalogProducts } from "@/server/queries/catalog";
export const dynamic="force-dynamic";
export default async function InventoryPage(){const products=await listCatalogProducts({includeInactive:true});return <SectionPage title="Inventory" description="Monitor availability, stock movement, and reorder thresholds." iconName="inventory" action="Record adjustment" actionHref="/admin/inventory/adjust" columns={["Product","SKU","Available","Reserved","Reorder at","Status"]} rows={products.map((p)=>({id:p.id,cells:[p.name,p.sku,String(p.stock),String(p.stockReserved),String(p.lowStockThreshold)],status:p.status}))}/>}
