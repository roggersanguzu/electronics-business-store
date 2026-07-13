import { Boxes } from "lucide-react";
import { InventoryAdjustmentForm } from "@/components/admin/inventory-adjustment-form";
import { PageHeader } from "@/components/admin/page-header";
import { listCatalogProducts } from "@/server/queries/catalog";
export const dynamic="force-dynamic";
export default async function AdjustInventoryPage(){const products=await listCatalogProducts({includeInactive:true});return <><PageHeader title="Adjust inventory" description="Record stock received, corrections, losses, or returns with an audit trail." icon={Boxes}/><InventoryAdjustmentForm products={products.map((product)=>({id:product.id,name:product.name,sku:product.sku,stock:product.stock}))}/></>}
