import { SITE, whatsappLink } from "./brand";
import { formatDate, formatNaira } from "./format";
import type { Inquiry, OrderStatus, StoredOrder } from "./types";

export type EmailTemplateKey =
  | "order-confirmation"
  | "order-alert"
  | "order-status"
  | "contact-ack"
  | "contact-alert"
  | "corporate-ack"
  | "corporate-alert"
  | "newsletter-welcome"
  | "test";

export const EMAIL_TEMPLATES: { key: EmailTemplateKey; label: string; audience: "Customer" | "Studio"; description: string }[] = [
  { key: "order-confirmation", label: "Order confirmation", audience: "Customer", description: "Sent when a gift request is placed — reference, items, totals, delivery and payment next steps." },
  { key: "order-alert", label: "New order alert", audience: "Studio", description: "Sent to the studio inbox whenever a new gift request arrives." },
  { key: "order-status", label: "Order status update", audience: "Customer", description: "Sent when the studio confirms, wraps, dispatches, delivers or cancels an order." },
  { key: "contact-ack", label: "Contact acknowledgement", audience: "Customer", description: "Reassures a sender that their website message has reached the studio." },
  { key: "contact-alert", label: "New message alert", audience: "Studio", description: "Sent to the studio when a contact form message is submitted." },
  { key: "corporate-ack", label: "Corporate brief acknowledgement", audience: "Customer", description: "Confirms a corporate gifting brief and explains what happens next." },
  { key: "corporate-alert", label: "New corporate brief alert", audience: "Studio", description: "Sent to the studio when a corporate gifting brief is submitted." },
  { key: "newsletter-welcome", label: "Atelier List welcome", audience: "Customer", description: "Warm welcome email for new newsletter subscribers." },
  { key: "test", label: "Test email", audience: "Studio", description: "A sample email to verify SMTP delivery and see the brand layout." },
];

export interface EmailData {
  order?: StoredOrder;
  inquiry?: Inquiry;
  status?: OrderStatus;
  note?: string;
  subscriberEmail?: string;
  reference?: string;
  name?: string;
  topic?: string;
  message?: string;
}

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function orderUrl(order: StoredOrder): string {
  return `${SITE.url}/order/${order.reference}`;
}

function whatsappOrderUrl(order: StoredOrder): string {
  return whatsappLink(`Hello Jové Atelier! I'd like to complete my gift request ${order.reference} (${formatNaira(order.total)}).`);
}

function paymentCopy(method: string): string {
  if (method === "payment-link") return "We'll send a secure payment link on WhatsApp or email once we confirm stock and delivery. You can pay by card or transfer through the link.";
  if (method === "invoice") return "We'll confirm your billing details and send a proforma invoice in your company's name. Production begins once payment is confirmed.";
  return "We'll send our official business account details on WhatsApp or email along with your order summary. Please don't send money to any account until you've confirmed it with our team.";
}

function statusCopy(status: OrderStatus): { heading: string; body: string; subject: string } {
  switch (status) {
    case "confirmed":
      return { subject: "is confirmed", heading: "Your gift is confirmed.", body: "Your gift is confirmed and in our production diary. We'll let you know as soon as it's wrapped and on its way." };
    case "wrapping":
      return { subject: "is being hand-wrapped", heading: "We're wrapping your gift.", body: "Our studio is hand-wrapping your gift right now — tissue, ribbon and your handwritten note. It will leave us very soon." };
    case "dispatched":
      return { subject: "is on its way", heading: "Your gift is on its way.", body: "Your gift has left our studio and is on its way. We'll share delivery confirmation as soon as it arrives." };
    case "delivered":
      return { subject: "has been delivered", heading: "Your gift has been delivered.", body: "Your gift has been delivered. We hope it made their day as much as it made ours." };
    case "cancelled":
      return { subject: "has been cancelled", heading: "Your gift request was cancelled.", body: "Your gift request has been cancelled. If this is unexpected, reply to this email or message us on WhatsApp and we'll sort it out." };
    default:
      return { subject: "has been received", heading: "We've received your gift request.", body: "Our gifting concierge will be in touch to confirm the details with you." };
  }
}

function shell({
  preheader,
  eyebrow,
  title,
  intro,
  body,
  ctaLabel,
  ctaUrl,
  footnote,
  footerNote,
}: {
  preheader: string;
  eyebrow: string;
  title: string;
  intro?: string;
  body: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footnote?: string;
  footerNote?: string;
}): string {
  const cta =
    ctaLabel && ctaUrl
      ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 4px;"><tr><td style="border-radius:999px;background:#6f1f2b;"><a href="${escapeHtml(ctaUrl)}" style="display:inline-block;padding:14px 28px;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;color:#fff9f1;text-decoration:none;border-radius:999px;">${escapeHtml(ctaLabel)}</a></td></tr></table>`
      : "";
  const note = footnote
    ? `<p style="margin:22px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#8a7770;">${footnote}</p>`
    : "";
  return `<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background:#f5efe6;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5efe6;padding:28px 12px;">
  <tr><td align="center">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#fffdf9;border-radius:20px;overflow:hidden;">
      <tr><td style="background:#6f1f2b;padding:30px 36px 26px;text-align:center;">
        <div style="font-family:Georgia,'Times New Roman',serif;font-size:42px;font-weight:bold;line-height:1;color:#fff9f1;letter-spacing:-1px;">Jov&eacute;</div>
        <div style="margin-top:8px;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:bold;letter-spacing:5px;color:#fff9f1;">ATELIER</div>
        <div style="margin-top:7px;font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:13px;color:#e8ca8c;">...the art of giving</div>
      </td></tr>
      <tr><td style="height:4px;background:#c2934d;font-size:0;line-height:0;">&nbsp;</td></tr>
      <tr><td style="padding:34px 36px 30px;">
        <p style="margin:0 0 10px;font-family:Arial,Helvetica,sans-serif;font-size:10.5px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#6f1f2b;">${escapeHtml(eyebrow)}</p>
        <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:29px;line-height:1.18;font-weight:normal;color:#241715;">${title}</h1>
        ${intro ? `<p style="margin:16px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.65;color:#4c3a34;">${intro}</p>` : ""}
        <div style="margin-top:18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.65;color:#4c3a34;">${body}</div>
        ${cta}
        ${note}
      </td></tr>
      <tr><td style="padding:22px 36px 26px;background:#241714;color:#d9c7bb;">
        <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:17px;font-style:italic;color:#e8ca8c;">Hand-wrapped in Port Harcourt, delivered with care.</p>
        <p style="margin:10px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:11.5px;line-height:1.7;color:#bfa99e;">
          Jov&eacute; Atelier &middot; Port Harcourt, Rivers State, Nigeria<br>
          <a href="mailto:${SITE.email}" style="color:#f5e9dc;text-decoration:underline;">${SITE.email}</a> &middot; ${SITE.hours} &middot; <a href="${SITE.instagram}" style="color:#f5e9dc;text-decoration:underline;">${SITE.instagramHandle}</a>
        </p>
        <p style="margin:10px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:10.5px;line-height:1.6;color:#8e786e;">${footerNote || "You received this email because you contacted Jové Atelier or placed a gift request."}</p>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
}

function p(text: string, style = "margin:0 0 12px;"): string {
  return `<p style="${style}">${text}</p>`;
}

function itemsTable(order: StoredOrder): string {
  const rows = order.items
    .map((item) => {
      const meta = [item.meta, item.note ? `Note: "${item.note}"` : ""].filter(Boolean).join(" · ");
      return `<tr>
        <td style="padding:11px 0;border-bottom:1px solid #eee4d8;vertical-align:top;">
          <div style="font-size:13.5px;font-weight:bold;color:#241715;">${escapeHtml(item.name)}</div>
          <div style="margin-top:2px;font-size:11.5px;line-height:1.5;color:#8a7770;">Qty ${item.quantity}${meta ? " · " + escapeHtml(meta) : ""}</div>
        </td>
        <td align="right" style="padding:11px 0 11px 14px;border-bottom:1px solid #eee4d8;vertical-align:top;white-space:nowrap;font-size:13.5px;font-weight:bold;color:#241715;">${formatNaira(item.price * item.quantity)}</td>
      </tr>`;
    })
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 2px;">${rows}</table>`;
}

function totalsBlock(order: StoredOrder): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:6px;font-size:13px;color:#4c3a34;">
    <tr><td style="padding:4px 0;">Subtotal</td><td align="right" style="padding:4px 0;font-weight:bold;color:#241715;">${formatNaira(order.subtotal)}</td></tr>
    <tr><td style="padding:4px 0;">Delivery &middot; ${escapeHtml(order.recipient.region)}</td><td align="right" style="padding:4px 0;font-weight:bold;color:#241715;">${order.recipient.region === "International" ? "Quoted separately" : formatNaira(order.deliveryFee)}</td></tr>
    <tr><td style="padding:4px 0;">Gift wrap &amp; handwritten note</td><td align="right" style="padding:4px 0;font-weight:bold;color:#6f1f2b;">Included</td></tr>
    <tr><td style="padding:10px 0 0;border-top:1px solid #eee4d8;font-weight:bold;color:#241715;">${order.recipient.region === "International" ? "Estimated total" : "Total"}</td><td align="right" style="padding:10px 0 0;border-top:1px solid #eee4d8;font-weight:bold;color:#241715;">${formatNaira(order.total)}</td></tr>
  </table>`;
}

function deliveryBlock(order: StoredOrder): string {
  return `<div style="margin-top:18px;padding:16px 18px;background:#f8f2ea;border-radius:14px;">
    <div style="font-size:10.5px;font-weight:bold;letter-spacing:1.6px;text-transform:uppercase;color:#8a7770;">Delivering to</div>
    <div style="margin-top:8px;font-size:13.5px;font-weight:bold;color:#241715;">${escapeHtml(order.recipient.name)} &middot; ${escapeHtml(order.recipient.phone)}</div>
    <div style="margin-top:4px;font-size:12.5px;line-height:1.6;color:#4c3a34;">${escapeHtml(order.recipient.address)}${order.recipient.city ? ", " + escapeHtml(order.recipient.city) : ""}${order.recipient.landmark ? " · Landmark: " + escapeHtml(order.recipient.landmark) : ""}</div>
    <div style="margin-top:6px;font-size:12px;color:#8a7770;">${order.recipient.date ? "Preferred date: " + escapeHtml(formatDate(order.recipient.date, { weekday: "short" })) : "Delivery date confirmed by our concierge"} &middot; ${escapeHtml(order.recipient.region)}</div>
  </div>`;
}

function noteBlock(order: StoredOrder): string {
  if (!order.giftNote.trim()) return "";
  return `<div style="margin-top:14px;padding:16px 18px;background:#f7e9e5;border-radius:14px;">
    <div style="font-size:10.5px;font-weight:bold;letter-spacing:1.6px;text-transform:uppercase;color:#6f1f2b;">Your handwritten note</div>
    <div style="margin-top:7px;font-family:Georgia,'Times New Roman',serif;font-size:19px;font-style:italic;line-height:1.4;color:#4d1b22;">&ldquo;${escapeHtml(order.giftNote)}&rdquo;</div>
  </div>`;
}

/* ------------------------------ Template renderers ------------------------------ */

function renderOrderConfirmation(order: StoredOrder): RenderedEmail {
  const firstName = order.customer.name.split(" ")[0] || "there";
  const body = `
    ${p(`Thank you for trusting us with your gift. Here is everything we have for your request <strong style="color:#6f1f2b;">${escapeHtml(order.reference)}</strong>.`)}
    ${itemsTable(order)}
    ${totalsBlock(order)}
    ${noteBlock(order)}
    ${deliveryBlock(order)}
    <div style="margin-top:18px;padding:16px 18px;background:#f8f2ea;border-radius:14px;">
      <div style="font-size:10.5px;font-weight:bold;letter-spacing:1.6px;text-transform:uppercase;color:#8a7770;">Next step: payment</div>
      <div style="margin-top:7px;font-size:13px;line-height:1.65;color:#4c3a34;">${escapeHtml(paymentCopy(order.paymentMethod))}</div>
    </div>
    ${p("Our gifting concierge will WhatsApp you within 30 minutes during studio hours to confirm availability, delivery and payment — before anything is charged.", "margin:18px 0 0;")}
  `;
  const html = shell({
    preheader: `Your gift request ${order.reference} is in — total ${formatNaira(order.total)}.`,
    eyebrow: "Gift request received",
    title: `Thank you, ${escapeHtml(firstName)}. <span style="font-style:italic;color:#6f1f2b;">Your gift is in good hands.</span>`,
    body,
    ctaLabel: "Continue on WhatsApp",
    ctaUrl: whatsappOrderUrl(order),
    footnote: `Prefer to view it online? <a href="${orderUrl(order)}" style="color:#6f1f2b;font-weight:bold;">Open your gift request &rarr;</a>`,
  });
  const text = `Jove Atelier - Gift request ${order.reference} received

Thank you, ${firstName}. Your gift is in good hands.

Reference: ${order.reference}
${order.items.map((item) => `- ${item.name} x${item.quantity}: ${formatNaira(item.price * item.quantity)}`).join("\n")}
Subtotal: ${formatNaira(order.subtotal)}
Delivery: ${order.recipient.region === "International" ? "Quoted separately" : formatNaira(order.deliveryFee)}
Total: ${formatNaira(order.total)}

Deliver to: ${order.recipient.name}, ${order.recipient.phone}
${order.recipient.address}, ${order.recipient.city} (${order.recipient.region})
${order.giftNote ? `Gift note: "${order.giftNote}"` : ""}

Next step - payment (${order.paymentMethod}): ${paymentCopy(order.paymentMethod)}

Continue on WhatsApp: ${whatsappOrderUrl(order)}
View online: ${orderUrl(order)}`;
  return { subject: `Your Jové Atelier gift request ${order.reference} is in`, html, text };
}

function renderOrderAlert(order: StoredOrder): RenderedEmail {
  const body = `
    ${p(`A new gift request just landed in the studio. Reference <strong style="color:#6f1f2b;">${escapeHtml(order.reference)}</strong> &middot; placed ${escapeHtml(formatDate(order.createdAt, { hour: "numeric", minute: "2-digit" }))}.`)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:4px;font-size:13px;color:#4c3a34;">
      <tr><td style="padding:4px 0;width:130px;color:#8a7770;">Customer</td><td style="padding:4px 0;font-weight:bold;color:#241715;">${escapeHtml(order.customer.name)} &middot; ${escapeHtml(order.customer.email)} &middot; ${escapeHtml(order.customer.phone)}</td></tr>
      <tr><td style="padding:4px 0;color:#8a7770;">Recipient</td><td style="padding:4px 0;font-weight:bold;color:#241715;">${escapeHtml(order.recipient.name)} &middot; ${escapeHtml(order.recipient.phone)} &middot; ${escapeHtml(order.recipient.region)}</td></tr>
      <tr><td style="padding:4px 0;color:#8a7770;">Payment</td><td style="padding:4px 0;font-weight:bold;color:#241715;text-transform:capitalize;">${escapeHtml(order.paymentMethod.replace("-", " "))} &middot; unpaid</td></tr>
    </table>
    <div style="margin-top:16px;">${itemsTable(order)}</div>
    ${totalsBlock(order)}
    ${deliveryBlock(order)}
    ${noteBlock(order)}
  `;
  const html = shell({
    preheader: `New gift request ${order.reference} · ${formatNaira(order.total)}`,
    eyebrow: "Studio notification",
    title: `New gift request <span style="color:#6f1f2b;">${escapeHtml(order.reference)}</span>`,
    body,
    ctaLabel: "Open in admin",
    ctaUrl: `${SITE.url}/admin/orders?order=${order.reference}`,
    footnote: order.recipient.note ? `Delivery note: ${escapeHtml(order.recipient.note)}` : undefined,
  });
  const text = `New gift request ${order.reference} - ${formatNaira(order.total)}\nCustomer: ${order.customer.name} (${order.customer.email}, ${order.customer.phone})\nRecipient: ${order.recipient.name} (${order.recipient.phone}) - ${order.recipient.address}, ${order.recipient.city}\nPayment: ${order.paymentMethod}\nOpen in admin: ${SITE.url}/admin/orders?order=${order.reference}`;
  return { subject: `New gift request ${order.reference} · ${formatNaira(order.total)}`, html, text };
}

function renderOrderStatus(order: StoredOrder, status: OrderStatus, note?: string): RenderedEmail {
  const copy = statusCopy(status);
  const firstName = order.customer.name.split(" ")[0] || "there";
  const body = `
    ${p(`Hi ${escapeHtml(firstName)},`)}
    ${p(copy.body)}
    ${note && note.trim() ? `<div style="margin:14px 0;padding:14px 16px;background:#f8f2ea;border-radius:14px;font-size:13px;line-height:1.65;color:#4c3a34;"><strong style="color:#241715;">A note from the studio:</strong> ${escapeHtml(note.trim())}</div>` : ""}
    <div style="margin-top:14px;padding:16px 18px;background:#f8f2ea;border-radius:14px;">
      <div style="font-size:10.5px;font-weight:bold;letter-spacing:1.6px;text-transform:uppercase;color:#8a7770;">Request ${escapeHtml(order.reference)}</div>
      <div style="margin-top:6px;font-size:13px;color:#4c3a34;">${order.items.map((item) => escapeHtml(item.name) + " × " + item.quantity).join("<br>")}</div>
      <div style="margin-top:6px;font-size:13px;color:#4c3a34;">Delivering to ${escapeHtml(order.recipient.name)}, ${escapeHtml(order.recipient.city)}</div>
    </div>
    <p style="margin:18px 0 0;font-size:13px;line-height:1.65;color:#4c3a34;">With love,<br><strong>Jové Atelier</strong> &middot; Port Harcourt</p>
  `;
  const html = shell({
    preheader: `Gift request ${order.reference} ${copy.subject}.`,
    eyebrow: "A little update",
    title: copy.heading,
    body,
    ctaLabel: "View your gift request",
    ctaUrl: orderUrl(order),
    footnote: `Questions? Just reply to this email or message us on WhatsApp at ${SITE.whatsappDisplay}.`,
  });
  const text = `Jove Atelier - Gift request ${order.reference} ${copy.subject}.\n\n${copy.heading}\n${copy.body}\n${note ? "Studio note: " + note + "\n" : ""}\nView: ${orderUrl(order)}`;
  return { subject: `Your gift request ${order.reference} ${copy.subject}`, html, text };
}

function renderInquiryAck(inquiry: Inquiry, corporate: boolean): RenderedEmail {
  const firstName = inquiry.name.split(" ")[0] || "there";
  const title = corporate ? `Your gifting brief is with us, ${escapeHtml(firstName)}.` : `We&rsquo;ve got your note, ${escapeHtml(firstName)}.`;
  const intro = corporate
    ? "Thank you for thinking of Jové Atelier for your people. Our corporate gifting team is reviewing your brief and will reply within one business day (usually sooner) with curated options, a digital mock-up and a clear quote."
    : "Thank you for reaching out. Your message has landed with our Port Harcourt studio, and a real person will reply within the hour during studio hours.";
  const summaryRows = corporate
    ? [
        ["Reference", inquiry.id],
        ["Company", inquiry.company || "—"],
        ["Occasion", inquiry.occasion || "—"],
        ["Quantity", inquiry.quantity || "—"],
        ["Budget", inquiry.budget || "—"],
        ["Delivery city", inquiry.city || "—"],
      ]
    : [
        ["Reference", inquiry.id],
        ["Topic", inquiry.occasion || "General question"],
      ];
  const body = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:2px;font-size:13px;color:#4c3a34;">
      ${summaryRows.map(([label, value]) => `<tr><td style="padding:5px 0;width:130px;color:#8a7770;">${escapeHtml(label)}</td><td style="padding:5px 0;font-weight:bold;color:#241715;">${escapeHtml(value)}</td></tr>`).join("")}
    </table>
    <div style="margin-top:14px;padding:15px 17px;background:#f8f2ea;border-radius:14px;font-size:13px;line-height:1.65;color:#4c3a34;"><strong style="color:#241715;">Your message:</strong><br>${escapeHtml(inquiry.message).replace(/\n/g, "<br>")}</div>
    <p style="margin:18px 0 0;">With love,<br><strong>Jové Atelier</strong> &middot; Port Harcourt</p>
  `;
  const html = shell({
    preheader: corporate ? `Your corporate gifting brief ${inquiry.id} is with our team.` : `We've received your message — reference ${inquiry.id}.`,
    eyebrow: corporate ? "Corporate gifting brief received" : "Message received",
    title,
    intro,
    body,
    ctaLabel: corporate ? "Continue on WhatsApp" : "Chat with us on WhatsApp",
    ctaUrl: whatsappLink(`Hello Jové Atelier! I just submitted ${corporate ? "a corporate gifting brief" : "a message"} (${inquiry.id}).`),
    footnote: `We reply from ${SITE.email} during studio hours (${SITE.hours}).`,
  });
  const text = `${title.replace(/&rsquo;/g, "'").replace(/&[a-z]+;/g, "")}\n\n${intro}\n\n${summaryRows.map(([label, value]) => `${label}: ${value}`).join("\n")}\n\nYour message:\n${inquiry.message}\n\nReference: ${inquiry.id}`;
  return {
    subject: corporate ? `Your corporate gifting brief is with us — ${inquiry.id}` : `We've got your note — Jové Atelier (${inquiry.id})`,
    html,
    text,
  };
}

function renderInquiryAlert(inquiry: Inquiry, corporate: boolean): RenderedEmail {
  const label = corporate ? "corporate brief" : "website message";
  const body = `
    ${p(`A new ${label} just arrived. Reference <strong style="color:#6f1f2b;">${escapeHtml(inquiry.id)}</strong>.`)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:2px;font-size:13px;color:#4c3a34;">
      <tr><td style="padding:5px 0;width:130px;color:#8a7770;">From</td><td style="padding:5px 0;font-weight:bold;color:#241715;">${escapeHtml(inquiry.name)} &middot; ${escapeHtml(inquiry.email)}${inquiry.phone ? " &middot; " + escapeHtml(inquiry.phone) : ""}</td></tr>
      <tr><td style="padding:5px 0;color:#8a7770;">Company</td><td style="padding:5px 0;font-weight:bold;color:#241715;">${escapeHtml(inquiry.company || "—")}</td></tr>
      <tr><td style="padding:5px 0;color:#8a7770;">Occasion / topic</td><td style="padding:5px 0;font-weight:bold;color:#241715;">${escapeHtml(inquiry.occasion || "—")}</td></tr>
      <tr><td style="padding:5px 0;color:#8a7770;">Quantity &amp; budget</td><td style="padding:5px 0;font-weight:bold;color:#241715;">${escapeHtml([inquiry.quantity, inquiry.budget].filter(Boolean).join(" · ") || "—")}</td></tr>
      <tr><td style="padding:5px 0;color:#8a7770;">Delivery city</td><td style="padding:5px 0;font-weight:bold;color:#241715;">${escapeHtml(inquiry.city || "—")}</td></tr>
    </table>
    <div style="margin-top:14px;padding:15px 17px;background:#f8f2ea;border-radius:14px;font-size:13px;line-height:1.65;color:#4c3a34;">${escapeHtml(inquiry.message).replace(/\n/g, "<br>")}</div>
  `;
  const html = shell({
    preheader: `New ${label} from ${inquiry.name} — ${inquiry.id}`,
    eyebrow: "Studio notification",
    title: corporate ? `New corporate brief <span style="color:#6f1f2b;">${escapeHtml(inquiry.company || inquiry.name)}</span>` : `New message from <span style="color:#6f1f2b;">${escapeHtml(inquiry.name)}</span>`,
    body,
    ctaLabel: "Open in admin",
    ctaUrl: `${SITE.url}/admin/inquiries?open=${inquiry.id}`,
  });
  const text = `New ${label} ${inquiry.id}\nFrom: ${inquiry.name} <${inquiry.email}> ${inquiry.phone}\nCompany: ${inquiry.company}\nOccasion: ${inquiry.occasion}\nQuantity: ${inquiry.quantity}\nBudget: ${inquiry.budget}\nCity: ${inquiry.city}\n\n${inquiry.message}`;
  return { subject: corporate ? `New corporate brief · ${inquiry.company || inquiry.name} · ${inquiry.quantity || inquiry.id}` : `New website message · ${inquiry.name}`, html, text };
}

function renderNewsletterWelcome(email: string): RenderedEmail {
  const body = `
    ${p("Welcome to <strong>The Atelier List</strong> — a quieter kind of mailing list, written by real people in our Port Harcourt studio.")}
    ${p("About twice a month we&rsquo;ll send new collections, seasonal edits, gifting ideas for the people in your life, and the occasional private studio note. Never noise, never spam.")}
    <div style="margin-top:16px;padding:16px 18px;background:#f8f2ea;border-radius:14px;font-size:13px;line-height:1.7;color:#4c3a34;">
      <strong style="color:#241715;">A little gift to start:</strong> every order includes hand-wrapping and a handwritten note. Use our gift studio to find the right box in under a minute.
    </div>
    <p style="margin:18px 0 0;">With love,<br><strong>Jové Atelier</strong> &middot; Port Harcourt</p>
  `;
  const html = shell({
    preheader: "Welcome to The Atelier List — first to know, first to gift.",
    eyebrow: "The Atelier List",
    title: "First to know. <span style=\"font-style:italic;color:#6f1f2b;\">First to gift.</span>",
    body,
    ctaLabel: "Explore the collection",
    ctaUrl: `${SITE.url}/shop`,
    footerNote: `You received this email because ${escapeHtml(email)} joined The Atelier List. To leave the list, reply with "Unsubscribe" or email ${SITE.email}.`,
  });
  const text = `Welcome to The Atelier List - Jove Atelier\n\nWelcome! About twice a month we'll send new collections, seasonal edits, gifting ideas and studio notes. Never noise, never spam.\n\nExplore the collection: ${SITE.url}/shop\n\nTo leave the list, reply "Unsubscribe" or email ${SITE.email}.`;
  return { subject: "Welcome to The Atelier List — first to know, first to gift", html, text };
}

function renderTestEmail(data: EmailData): RenderedEmail {
  const name = data.name?.trim() || "there";
  const body = `
    ${p(`Hi ${escapeHtml(name)},`)}
    ${p("This is a test email from your Jové Atelier admin workspace. If you&rsquo;re reading it in your inbox, your SMTP settings are working and your branded emails are ready to send.")}
    <div style="margin-top:16px;padding:16px 18px;background:#f8f2ea;border-radius:14px;font-size:13px;line-height:1.7;color:#4c3a34;">
      <strong style="color:#241715;">What customers receive</strong><br>
      Order confirmations, payment next steps, order status updates, contact and corporate brief acknowledgements, studio alerts and The Atelier List welcome.
    </div>
    <p style="margin:18px 0 0;">With love,<br><strong>Jové Atelier</strong> &middot; Port Harcourt</p>
  `;
  const html = shell({
    preheader: "Test email from Jové Atelier — SMTP is working.",
    eyebrow: "Test email",
    title: "Your emails are looking <span style=\"font-style:italic;color:#6f1f2b;\">beautiful.</span>",
    body,
    ctaLabel: "Open the storefront",
    ctaUrl: SITE.url,
  });
  return { subject: "Jové Atelier test email — everything is working", html, text: "Jove Atelier test email. If you received this, your SMTP settings are working." };
}

export function renderEmail(template: EmailTemplateKey, data: EmailData = {}): RenderedEmail {
  switch (template) {
    case "order-confirmation":
      return renderOrderConfirmation(data.order as StoredOrder);
    case "order-alert":
      return renderOrderAlert(data.order as StoredOrder);
    case "order-status":
      return renderOrderStatus(data.order as StoredOrder, data.status || "confirmed", data.note);
    case "contact-ack": {
      const inquiry = data.inquiry as Inquiry;
      return renderInquiryAck(inquiry, false);
    }
    case "corporate-ack": {
      const inquiry = data.inquiry as Inquiry;
      return renderInquiryAck(inquiry, true);
    }
    case "contact-alert": {
      const inquiry = data.inquiry as Inquiry;
      return renderInquiryAlert(inquiry, false);
    }
    case "corporate-alert": {
      const inquiry = data.inquiry as Inquiry;
      return renderInquiryAlert(inquiry, true);
    }
    case "newsletter-welcome":
      return renderNewsletterWelcome(data.subscriberEmail || "");
    case "test":
      return renderTestEmail(data);
  }
}
