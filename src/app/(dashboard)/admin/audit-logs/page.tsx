import { ShieldCheck } from "lucide-react";
import { SectionPage } from "@/components/admin/section-page";
import { listAuditLogs } from "@/server/queries/admin";
import { formatDate } from "@/lib/utils";
export const dynamic="force-dynamic";
export default async function AuditLogsPage(){const logs=await listAuditLogs();return <SectionPage title="Audit logs" description="Immutable oversight of sensitive administrative activity." icon={ShieldCheck} columns={["Time","Actor","Action","Resource","IP address","Result"]} rows={logs.map((log)=>{const actor=log.actorId as unknown as {firstName?:string;lastName?:string;email?:string};return {id:String(log._id),cells:[formatDate(log.createdAt),actor?.firstName?`${actor.firstName} ${actor.lastName}`:actor?.email??"System",log.action,`${log.resourceType}${log.resourceId?` | ${log.resourceId}`:""}`,log.ipAddress??"Not available"],status:log.success?"active":"failed"}})}/>} 
