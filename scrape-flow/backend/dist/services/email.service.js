"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmail = sendEmail;
exports.sendVerificationEmail = sendVerificationEmail;
exports.sendPasswordResetEmail = sendPasswordResetEmail;
exports.sendInviteEmail = sendInviteEmail;
exports.sendInvitationEmail = sendInvitationEmail;
const resend_1 = require("resend");
const logger_1 = __importDefault(require("../config/logger"));
let resendClient = null;
function getResendClient() {
    if (!resendClient) {
        const apiKey = process.env.RESEND_API_KEY;
        if (!apiKey) {
            throw new Error("RESEND_API_KEY not configured");
        }
        resendClient = new resend_1.Resend(apiKey);
    }
    return resendClient;
}
const FROM = process.env.EMAIL_FROM || "noreply@supportdesk.ai";
async function sendEmail(to, subject, html) {
    try {
        const client = getResendClient();
        await client.emails.send({ from: FROM, to, subject, html });
        logger_1.default.info(`Email sent to ${to}: ${subject}`);
    }
    catch (error) {
        logger_1.default.error(`Failed to send email to ${to}:`, error);
    }
}
function sendVerificationEmail(email, token) {
    const url = `${process.env.APP_URL}/verify-email/${token}`;
    return sendEmail(email, "Verify your email address", `<p>Click <a href="${url}">here</a> to verify your email address.</p>`);
}
function sendPasswordResetEmail(email, token) {
    const url = `${process.env.APP_URL}/reset-password/${token}`;
    return sendEmail(email, "Reset your password", `<p>Click <a href="${url}">here</a> to reset your password. This link expires in 1 hour.</p>`);
}
function sendInviteEmail(email, workspaceName, invitedByName) {
    return sendEmail(email, `You've been invited to ${workspaceName}`, `<p>${invitedByName} has invited you to join ${workspaceName} on SupportDesk AI.</p>`);
}
async function sendInvitationEmail(invitation, workspace, inviter, frontendUrl) {
    const inviteLink = `${frontendUrl || process.env.FRONTEND_URL || "http://localhost:3000"}/accept-invite/${invitation.token}`;
    await sendEmail(invitation.email, `${inviter.name} invited you to join ${workspace.name} on SupportLey`, `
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
    `);
}
//# sourceMappingURL=email.service.js.map