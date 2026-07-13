import { ShoppingBag } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";
import { listCategories } from "@/server/queries/catalog";
export const dynamic="force-dynamic";
export default async function NewProductPage(){const categories=await listCategories();return <><PageHeader title="Add product" description="Create a catalogue item, upload its media to Cloudinary, and create opening stock in MongoDB." icon={ShoppingBag}/><ProductForm categories={categories}/></>}
