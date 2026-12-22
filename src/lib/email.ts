import nodemailer from "nodemailer";
import { SITE } from "./brand";
import { getDb, getEmail, insertEmail, updateEmailDelivery } from "./db";
import { renderEmail, type EmailData, type EmailTemplateKey } from "./email-templates";
import { getStoreSettings } from "./settings";
import type { EmailRecord, Inquiry, StoredOrder } from "./types";

export { EMAIL_TEMPLATES } from "./email-templates";
export type { EmailTemplateKey } from "./email-templates";

export function emailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && (process.env.EMAIL_FROM || process.env.SMTP_FROM || process.env.SMTP_USER));
}

function mailFrom(): string {
  const raw = process.env.EMAIL_FROM || process.env.SMTP_FROM || SITE.email;
  if (raw.includes("<")) return raw;
  return `"Jové Atelier" <${raw}>`;
}

function formatRecipient(email: string, name: string): string {
  if (!name) return email;
  const safeName = name.replace(/["\\\r\n]/g, "").trim();
  return safeName ? `"${safeName}" <${email}>` : email;
}

async function deliver(id: string): Promise<EmailRecord | null> {
  const record = getEmail(id);
  if (!record) return null;
  if (!emailConfigured()) {
    return updateEmailDelivery(id, { status: "queued", error: "SMTP is not configured — stored in the outbox." });
  }
  try {
    const port = Number(process.env.SMTP_PORT || 587);
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: process.env.SMTP_SECURE === "true" || port === 465,
      ...(process.env.SMTP_USER ? { auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || "" } } : {}),
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 12000,
    });
    await transport.sendMail({
      from: mailFrom(),
      to: formatRecipient(record.toEmail, record.toName),
      replyTo: process.env.EMAIL_REPLY_TO || SITE.email,
      subject: record.subject,
      html: record.html,
      text: record.text,
    });
    return updateEmailDelivery(id, { status: "sent", error: "", sentAt: new Date().toISOString() });
  } catch (error) {
    console.error("[email:deliver]", error);
    return updateEmailDelivery(id, { status: "failed", error: error instanceof Error ? error.message.slice(0, 500) : "Delivery failed." });
  }
}

export async function sendEmail(input: {
  to: string;
  toName?: string;
  template: EmailTemplateKey;
  data?: EmailData;
  subjectOverride?: string;
}): Promise<EmailRecord> {
  const rendered = renderEmail(input.template, input.data || {});
  const record = insertEmail({
    toEmail: input.to.trim(),
    toName: (input.toName || "").trim(),
    subject: input.subjectOverride || rendered.subject,
    template: input.template,
    html: rendered.html,
    text: rendered.text,
    status: "queued",
    meta: { orderReference: input.data?.order?.reference, inquiryId: input.data?.inquiry?.id },
  });
  return (await deliver(record.id)) || record;
}

/** Send automatic store emails only when notifications are enabled in admin settings. */
export async function notify(input: {
  to: string;
  toName?: string;
  template: EmailTemplateKey;
  data?: EmailData;
}): Promise<EmailRecord | null> {
  const settings = getStoreSettings();
  if (!settings.emailNotifications) return null;
  if (!input.to || !/.+@.+\..+/.test(input.to)) return null;
  try {
    return await sendEmail(input);
  } catch (error) {
    console.error("[email:notify]", error);
    return null;
  }
}

export async function resendEmail(id: string): Promise<EmailRecord | null> {
  return deliver(id);
}

export function sampleOrder(reference = "JVA-261222-SAMPLE"): StoredOrder {
  const now = new Date().toISOString();
  return {
    reference,
    createdAt: now,
    status: "received",
    paymentStatus: "unpaid",
    adminNotes: "",
    history: [{ status: "received", at: now, by: "system", note: "Sample gift request" }],
    customer: { name: "Ada Okonkwo", email: "ada@example.com", phone: "08031234567" },
    recipient: { name: "Ngozi Kalio", phone: "08039876543", region: "Port Harcourt Metro", city: "GRA Phase 2, Port Harcourt", address: "12 Ada George Close, GRA Phase 2", landmark: "Near the roundabout", date: "", note: "Call on arrival" },
    giftNote: "Happy birthday, Ngozi! Wishing you a year as lovely as you are.",
    paymentMethod: "bank-transfer",
    items: [
      { id: "product-the-signature-edit", kind: "product", name: "The Signature Edit", image: "/images/product-signature-edit.webp", price: 65000, quantity: 1, meta: "Signature box · 28 × 22 × 11 cm" },
      { id: "custom-petite-sample", kind: "custom-box", name: "Custom The Petite", image: "/images/build-a-box.webp", price: 35000, quantity: 1, meta: "The Petite · Burgundy ribbon · 3 picks", note: "For Ngozi, with love." },
    ],
    subtotal: 100000,
    deliveryFee: 3500,
    total: 103500,
  };
}

export function sampleInquiry(type: "corporate" | "general" = "corporate"): Inquiry {
  return {
    id: type === "corporate" ? "JVA-C-261222-SAMPLE" : "JVA-G-261222-SAMPLE",
    type,
    name: type === "corporate" ? "Chinedu Eze" : "Ada Okonkwo",
    email: type === "corporate" ? "chinedu@example.com" : "ada@example.com",
    phone: "08031234567",
    company: type === "corporate" ? "Rivergate Energy" : "",
    occasion: type === "corporate" ? "Client appreciation" : "Help choosing a gift",
    quantity: type === "corporate" ? "25–49 boxes" : "",
    budget: type === "corporate" ? "₦40,000 – ₦70,000 per box" : "",
    city: "Port Harcourt",
    message:
      type === "corporate"
        ? "We need 25 client gifts delivered in Port Harcourt before 20 December, with our logo on the sleeves and a handwritten note in each box."
        : "I'd love help choosing a birthday gift for my sister under ₦70,000. She loves candles and good coffee.",
    status: "new",
    createdAt: new Date().toISOString(),
    handledAt: "",
  };
}

export async function sendTestEmail(to: string, template: EmailTemplateKey, name?: string): Promise<EmailRecord> {
  let data: EmailData = { name: name || "there" };
  if (template === "order-confirmation" || template === "order-alert") data = { order: sampleOrder() };
  if (template === "order-status") data = { order: { ...sampleOrder(), status: "confirmed" }, status: "confirmed", note: "We've received your transfer — thank you!" };
  if (template === "corporate-ack" || template === "corporate-alert") data = { inquiry: sampleInquiry("corporate") };
  if (template === "contact-ack" || template === "contact-alert") data = { inquiry: sampleInquiry("general") };
  if (template === "newsletter-welcome") data = { subscriberEmail: to };
  return sendEmail({ to, toName: name, template, data });
}

export function countEmails(): { sent: number; queued: number; failed: number; total: number } {
  const row = getDb()
    .prepare("SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'sent' THEN 1 ELSE 0 END) AS sent, SUM(CASE WHEN status = 'queued' THEN 1 ELSE 0 END) AS queued, SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) AS failed FROM emails")
    .get() as { total: number; sent: number | null; queued: number | null; failed: number | null };
  return { total: Number(row.total || 0), sent: Number(row.sent || 0), queued: Number(row.queued || 0), failed: Number(row.failed || 0) };
}
