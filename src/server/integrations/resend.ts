import { Resend } from "resend";
import { env, requireEnv } from "@/server/config/env";
import { connectMongo } from "@/server/db/mongodb";
import { NotificationModel } from "@/server/db/models/notification";

let resend: Resend | null = null;
function getResend() {
  if (!resend) resend = new Resend(requireEnv("RESEND_API_KEY"));
  return resend;
}

export async function sendTransactionalEmail(input: { to: string; subject: string; html: string; template: string; payload: Record<string, unknown>; userId?: string }) {
  await connectMongo();
  const notification = await NotificationModel.create({
    userId: input.userId,
    channel: "EMAIL",
    status: "QUEUED",
    template: input.template,
    subject: input.subject,
    recipient: input.to,
    payload: input.payload,
  });
  try {
    const result = await getResend().emails.send({
      from: env("EMAIL_FROM") || "Musema Electronics <onboarding@resend.dev>",
      to: input.to,
      subject: input.subject,
      html: input.html,
    });
    if (result.error) throw new Error(result.error.message);
    await notification.updateOne({ status: "SENT", sentAt: new Date(), providerId: result.data?.id });
    return result.data;
  } catch (error) {
    await notification.updateOne({ status: "FAILED", error: error instanceof Error ? error.message : "Unknown email error" });
    throw error;
  }
}
