import { ShieldCheck, UserStar } from "lucide-react";
import { redirect } from "next/navigation";
import { AdministratorControls } from "@/components/admin/administrator-controls";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDate } from "@/lib/utils";
import { requireAdmin } from "@/server/auth/session";
import { listAdministrators } from "@/server/queries/admin";
export const dynamic="force-dynamic";
export default async function AdministratorsPage(){const user=await requireAdmin();if(user.role!=="SUPER_ADMIN")redirect("/admin");const staff=await listAdministrators();return <><PageHeader title="Administrators" description="Create and govern administrator access." icon={UserStar} action="Add administrator" actionHref="/admin/administrators/new"/><div className="mb-5 flex gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800"><ShieldCheck className="shrink-0" size={20}/><p>Creation, suspension, reactivation, password resets, and deletion are stored in MongoDB audit logs.</p></div><section className="card overflow-hidden"><div className="table-wrap"><table className="data-table"><thead><tr><th>Administrator</th><th>Role</th><th>Last active</th><th>Status</th><th>Controls</th></tr></thead><tbody>{staff.map((person)=><tr key={String(person._id)}><td><p className="font-bold text-slate-900">{person.firstName} {person.lastName}</p><p className="text-xs text-slate-500">{person.email}</p></td><td>{person.role.replaceAll("_"," ")}</td><td>{person.lastLoginAt?formatDate(person.lastLoginAt):"Never"}</td><td><StatusBadge status={person.status.toLowerCase()}/></td><td>{String(person._id)===user.id?<span className="text-xs text-slate-400">Current account</span>:<AdministratorControls id={String(person._id)} status={person.status}/>}</td></tr>)}</tbody></table></div></section></>}
