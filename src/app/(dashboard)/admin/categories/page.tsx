import { SectionPage } from "@/components/admin/section-page";
import { listCategories } from "@/server/queries/catalog";
export const dynamic="force-dynamic";
export default async function CategoriesAdminPage(){const categories=await listCategories();return <SectionPage title="Categories" description="Organise storefront navigation and product grouping." iconName="categories" action="Add category" actionHref="/admin/categories/new" columns={["Category","Slug","Products","Status"]} rows={categories.map(c=>({id:c.slug,cells:[c.name,c.slug,String(c.count)],status:"active",href:`/shop?category=${c.slug}`}))}/>}
