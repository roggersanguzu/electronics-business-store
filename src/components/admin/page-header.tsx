import type { LucideIcon } from "lucide-react";
import { Plus } from "lucide-react";
import Link from "next/link";
export function PageHeader({title,description,action,actionHref,icon:Icon}: {title:string;description:string;action?:string;actionHref?:string;icon?:LucideIcon}){return <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div>{Icon&&<p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-600"><Icon size={16}/>Management</p>}<h1 className="text-3xl font-black text-slate-900">{title}</h1><p className="mt-1 text-sm text-slate-500">{description}</p></div>{action&&actionHref&&<Link href={actionHref} className="btn btn-primary"><Plus size={18}/>{action}</Link>}</div>}
