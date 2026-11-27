import nodemailer from "nodemailer";
import { Resend } from "resend";
import { store } from "@/config/store";
import { renderEnquiryEmail, type EnquiryPayload } from "./email-template";
import type { SendResult } from "./types";

export async function sendEnquiryEmail(p: EnquiryPayload, to: string): Promise<SendResult> {
  const { subject, html, text } = renderEnquiryEmail(p, store.name);

  // 1. Check if SMTP / Gmail is configured
  // E.g. GMAIL_USER and GMAIL_APP_PASSWORD, or SMTP_HOST / SMTP_USER / SMTP_PASS
  const gmailUser = process.env.GMAIL_USER || process.env.SMTP_USER;
  const gmailPass = process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS;

  if (gmailUser && gmailPass) {
    try {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: gmailUser,
          pass: gmailPass,
        },
      });

      const info = await transporter.sendMail({
        from: `"${store.name}" <${gmailUser}>`,
        to,
        subject,
        text,
        html,
      });

      return { status: "SENT", response: `Accepted by Gmail/SMTP, id ${info.messageId}` };
    } catch (e) {
      console.error("Gmail/SMTP send error:", e);
      return { status: "FAILED", response: `SMTP error: ${(e as Error).message}`, retryable: true };
    }
  }

  // 2. Fallback to Resend if RESEND_API_KEY is provided
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (apiKey && from) {
    try {
      const { data, error } = await new Resend(apiKey).emails.send({ from, to, subject, html, text });
      if (error) {
        const code = (error as { statusCode?: number | null }).statusCode ?? 0;
        return {
          status: "FAILED",
          response: `${error.name}: ${error.message}`,
          retryable: code === 0 || code === 429 || code >= 500,
        };
      }
      return { status: "SENT", response: `Accepted by Resend, id ${data?.id}` };
    } catch (e) {
      return { status: "FAILED", response: `Network error: ${(e as Error).message}`, retryable: true };
    }
  }

  return {
    status: "SKIPPED",
    response: "Email not configured (Set GMAIL_USER & GMAIL_APP_PASSWORD or RESEND_API_KEY & EMAIL_FROM)",
  };
}
