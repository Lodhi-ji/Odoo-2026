import { env } from "../../config/env.js";
import { resend } from "./client.js";

type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
};

export async function sendEmail(input: SendEmailInput): Promise<boolean> {
  if (!resend) {
    if (env.nodeEnv !== "production") {
      console.warn("[email] RESEND_API_KEY not set — skipping send:", input.subject);
    }
    return false;
  }

  const { error } = await resend.emails.send({
    from: env.emailFrom,
    to: input.to,
    subject: input.subject,
    html: input.html,
  });

  if (error) {
    console.error("[email] Resend error:", error);
    return false;
  }

  return true;
}
