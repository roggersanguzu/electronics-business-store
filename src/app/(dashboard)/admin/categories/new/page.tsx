import { Tags } from "lucide-react";
import { CategoryForm } from "@/components/admin/category-form";
import { PageHeader } from "@/components/admin/page-header";

export default function NewCategoryPage(){return <><PageHeader title="Add category" description="Create a product grouping for storefront navigation." icon={Tags}/><CategoryForm/></>}
