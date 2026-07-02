import { Resend } from "resend";
import logger from "../config/logger";

let resendClient: Resend | null = null;

function getResendClient(): Resend {
  if (!resendClient) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error("RESEND_API_KEY not configured");
    }
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

const FROM = process.env.EMAIL_FROM || "noreply@supportdesk.ai";

export async function sendEmail(
  to: string,
  subject: string,
  html: string
): Promise<void> {
  try {
    const client = getResendClient();
    await client.emails.send({ from: FROM, to, subject, html });
    logger.info(`Email sent to ${to}: ${subject}`);
  } catch (error) {
    logger.error(`Failed to send email to ${to}:`, error);
  }
}

export function sendVerificationEmail(email: string, token: string): Promise<void> {
  const url = `${process.env.APP_URL}/verify-email/${token}`;
  return sendEmail(
    email,
    "Verify your email address",
    `<p>Click <a href="${url}">here</a> to verify your email address.</p>`
  );
}

export function sendPasswordResetEmail(email: string, token: string): Promise<void> {
  const url = `${process.env.APP_URL}/reset-password/${token}`;
  return sendEmail(
    email,
    "Reset your password",
    `<p>Click <a href="${url}">here</a> to reset your password. This link expires in 1 hour.</p>`
  );
}

export function sendInviteEmail(email: string, workspaceName: string, invitedByName: string): Promise<void> {
  return sendEmail(
    email,
    `You've been invited to ${workspaceName}`,
    `<p>${invitedByName} has invited you to join ${workspaceName} on SupportDesk AI.</p>`
  );
}

export async function sendInvitationEmail(
  invitation: any,
  workspace: any,
  inviter: any,
  frontendUrl?: string
): Promise<void> {
  const inviteLink = `${frontendUrl || process.env.FRONTEND_URL || "http://localhost:3000"}/accept-invite/${invitation.token}`;

  await sendEmail(
    invitation.email,
    `${inviter.name} invited you to join ${workspace.name} on SupportLey`,
    `
      <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto;">
        <h2>You're invited!</h2>
        <p><strong>${inviter.name}</strong> has invited you to join
           <strong>${workspace.name}</strong> on SupportLey as a
           <strong>${invitation.role}</strong>.</p>
        ${invitation.personalMessage
          ? `<p><em>"${invitation.personalMessage}"</em></p>`
          : ""}
        <a href="${inviteLink}"
           style="display:inline-block;padding:12px 24px;background:#6366f1;
                  color:white;text-decoration:none;border-radius:8px;margin:16px 0;">
          Accept Invitation
        </a>
        <p style="color:#888;font-size:12px;">
          This invitation expires in 7 days.
          If you did not expect this, you can ignore this email.
        </p>
      </div>
    `
  );
}
