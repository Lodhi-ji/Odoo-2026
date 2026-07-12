import { env } from "../../config/env.js";

function layout(title: string, body: string) {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><title>${title}</title></head>
<body style="font-family: system-ui, sans-serif; background: #eef3f1; padding: 32px; color: #0c1f24;">
  <div style="max-width: 480px; margin: 0 auto; background: #fff; border-radius: 12px; padding: 32px;">
    <p style="font-size: 20px; font-weight: 600; margin: 0 0 8px;">AssetFlow</p>
    ${body}
  </div>
</body>
</html>`;
}

export function passwordResetEmail(name: string, resetToken: string) {
  const url = `${env.frontendUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;
  return {
    subject: "Reset your AssetFlow password",
    html: layout(
      "Reset password",
      `<p>Hi ${name},</p>
       <p>We received a request to reset your password. Click the button below — this link expires in 1 hour.</p>
       <p style="margin: 24px 0;">
         <a href="${url}" style="display: inline-block; background: #0c1f24; color: #fff; padding: 12px 20px; border-radius: 8px; text-decoration: none;">
           Reset password
         </a>
       </p>
       <p style="font-size: 13px; color: #64748b;">If you didn’t request this, you can ignore this email.</p>`
    ),
  };
}

export function loginOtpEmail(name: string, code: string) {
  return {
    subject: "Your AssetFlow login code",
    html: layout(
      "Login verification",
      `<p>Hi ${name},</p>
       <p>Use this one-time code to finish signing in. It expires in <strong>10 minutes</strong>.</p>
       <p style="margin: 28px 0; font-size: 32px; font-weight: 700; letter-spacing: 8px; text-align: center;">
         ${code}
       </p>
       <p style="font-size: 13px; color: #64748b;">If you didn’t try to sign in, you can ignore this email.</p>`
    ),
  };
}

export function notificationEmail(title: string, message: string, link?: string) {
  const cta = link
    ? `<p style="margin: 24px 0;">
         <a href="${env.frontendUrl}${link.startsWith("/") ? link : `/${link}`}"
            style="display: inline-block; background: #0c1f24; color: #fff; padding: 12px 20px; border-radius: 8px; text-decoration: none;">
           View details
         </a>
       </p>`
    : "";

  return {
    subject: title,
    html: layout(
      title,
      `<p style="font-size: 16px; font-weight: 600;">${title}</p>
       <p>${message}</p>
       ${cta}`
    ),
  };
}
