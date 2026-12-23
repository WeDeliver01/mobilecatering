import nodemailer from "nodemailer";
import { MAIN_EMAIL } from "@/lib/company";

// Email goes through Resend's HTTPS API when RESEND_API_KEY is set (many servers block
// outgoing SMTP ports). Otherwise any SMTP provider works: SMTP_HOST, SMTP_PORT,
// SMTP_USER, SMTP_PASSWORD. EMAIL_FROM is the sender and must be on a verified domain.
// With neither configured, sends are logged and skipped so bookings keep working.

let cachedTransport: nodemailer.Transporter | null | undefined;

export function isEmailConfigured(): boolean {
  return !!process.env.RESEND_API_KEY || isSmtpConfigured();
}

function isSmtpConfigured(): boolean {
  return !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD);
}

function getTransport(): nodemailer.Transporter | null {
  if (cachedTransport !== undefined) return cachedTransport;
  if (!isSmtpConfigured()) {
    cachedTransport = null;
    return cachedTransport;
  }
  const port = Number(process.env.SMTP_PORT ?? 587);
  cachedTransport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
  });
  return cachedTransport;
}

export interface EmailAttachment {
  filename: string;
  content: string; // utf-8 text (e.g. an .html or .txt consent copy)
  contentType?: string;
}

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments?: EmailAttachment[];
  replyTo?: string;
}

async function sendViaResend(apiKey: string, input: SendEmailInput): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || `Bookings <${MAIN_EMAIL}>`,
        to: [input.to], subject: input.subject, html: input.html, text: input.text,
        reply_to: input.replyTo || undefined,
        attachments: input.attachments?.map((a) => ({
          filename: a.filename, content: Buffer.from(a.content, "utf-8").toString("base64"), content_type: a.contentType,
        })),
      }),
    });
    if (res.ok) return { ok: true };
    const body = (await res.json().catch(() => null)) as { message?: string } | null;
    const error = `Resend refused the email (${res.status}): ${body?.message ?? "no reason given"}`;
    console.error("[email]", error);
    return { ok: false, error };
  } catch (e) {
    console.error("[email] could not reach Resend:", e);
    return { ok: false, error: "Could not reach Resend. Please try again." };
  }
}

export async function sendEmail(input: SendEmailInput): Promise<{ ok: boolean; error?: string }> {
  if (!input.to) return { ok: false, error: "No recipient address." };
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) return sendViaResend(resendKey, input);
  const transport = getTransport();
  if (!transport) {
    console.log(`[email] not configured (no RESEND_API_KEY or SMTP settings) - skipped "${input.subject}" to ${input.to}`);
    return { ok: false, error: "Email is not configured yet." };
  }
  const from = process.env.EMAIL_FROM || process.env.SMTP_USER || "no-reply@example.com";
  try {
    await transport.sendMail({
      from, to: input.to, subject: input.subject, html: input.html, text: input.text, replyTo: input.replyTo,
      attachments: input.attachments,
    });
    return { ok: true };
  } catch (e) {
    console.error("[email] send failed:", e);
    return { ok: false, error: e instanceof Error ? e.message : "Unknown email error." };
  }
}
