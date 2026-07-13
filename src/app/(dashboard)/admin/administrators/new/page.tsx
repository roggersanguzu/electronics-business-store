import { UserPlus } from "lucide-react";
import { redirect } from "next/navigation";
import { AdministratorForm } from "@/components/admin/administrator-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/server/auth/session";
export default async function NewAdministratorPage(){const user=await requireAdmin();if(user.role!=="SUPER_ADMIN")redirect("/admin");return <><PageHeader title="Add administrator" description="Create a staff account with controlled administrative access." icon={UserPlus}/><AdministratorForm/></>}
