import { SectionPage } from "@/components/admin/section-page";
import { formatDate } from "@/lib/utils";
import { listNotifications } from "@/server/queries/admin";
export const dynamic="force-dynamic";
export default async function AdminNotifications(){const notifications=await listNotifications();return <SectionPage title="Notifications" description="Review transactional email, SMS, and in-app delivery events." iconName="notifications" columns={["Subject","Recipient","Channel","Template","Created","Status"]} rows={notifications.map((notification)=>({id:String(notification._id),cells:[notification.subject??notification.template,notification.recipient,notification.channel,notification.template,formatDate(notification.createdAt)],status:notification.status.toLowerCase()}))}/>}
