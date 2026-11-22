import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import { getEnv } from "@/lib/env";

// ───────────────────────────── Transport ─────────────────────────────

let transporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  const env = getEnv();
  if (env.EMAIL_PROVIDER === "none" || env.EMAIL_PROVIDER === "resend") return null;
  if (!transporter) {
    const hasAuth = Boolean(env.SMTP_USER);
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST ?? "localhost",
      port: env.SMTP_PORT ?? 1025,
      secure: env.SMTP_SECURE,
      auth: hasAuth ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD } : undefined,
    });
  }
  return transporter;
}

// Fire-and-forget-safe: never throws so a mail failure can't break a request.
export async function sendEmail(to: string, subject: string, html: string, text: string) {
  const env = getEnv();
  try {
    if (env.EMAIL_PROVIDER === "resend") {
      if (!env.RESEND_API_KEY) {
        console.warn("sendEmail: RESEND_API_KEY missing, skipping", { to, subject });
        return;
      }
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: env.EMAIL_FROM, to, subject, html, text }),
      });
      if (!res.ok) console.error("Resend send failed:", res.status, await res.text());
      return;
    }

    const tx = getTransporter();
    if (!tx) return;
    await tx.sendMail({ from: env.EMAIL_FROM, to, subject, html, text });
  } catch (error) {
    console.error("sendEmail failed:", error);
  }
}

// ───────────────────────────── Templates ─────────────────────────────

const BRAND = "#E2001A"; // Mobiliar red (--brand in globals.css)
const INK = "#1a1a1a";
const MUTED = "#6b7280";
const BORDER = "#e5e7eb";

function layout(opts: { preheader?: string; body: string }) {
  const env = getEnv();
  const appName = env.NEXT_PUBLIC_APP_NAME;
  const appUrl = env.APP_URL.replace(/\/$/, "");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${appName}</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;color:${INK};">
${opts.preheader ? `<div style="display:none;max-height:0;overflow:hidden;">${opts.preheader}</div>` : ""}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
          <tr>
            <td style="background:${BRAND};padding:18px 28px;border-radius:8px 8px 0 0;">
              <a href="${appUrl}" style="color:#ffffff;text-decoration:none;font-size:22px;font-weight:bold;font-style:italic;letter-spacing:-0.5px;">
                die <span style="font-style:normal;">Mobiliar</span>
              </a>
            </td>
          </tr>
          <tr>
            <td style="background:#ffffff;padding:32px 28px;border-left:1px solid ${BORDER};border-right:1px solid ${BORDER};">
              ${opts.body}
            </td>
          </tr>
          <tr>
            <td style="padding:20px 28px;border:1px solid ${BORDER};border-top:none;border-radius:0 0 8px 8px;background:#fafafa;">
              <p style="margin:0;font-size:12px;line-height:1.6;color:${MUTED};">
                &copy; ${new Date().getFullYear()} ${appName} &middot; Musterstrasse 1, 8000 Z&uuml;rich<br/>
                You are receiving this email because of activity on your account.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function h1(text: string) {
  return `<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:${INK};">${text}</h1>`;
}

function para(text: string) {
  return `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:${INK};">${text}</p>`;
}

function muted(text: string) {
  return `<p style="margin:0 0 14px;font-size:13px;line-height:1.6;color:${MUTED};">${text}</p>`;
}

function button(label: string, url: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0;">
    <tr>
      <td style="border-radius:6px;background:${BRAND};">
        <a href="${url}" style="display:inline-block;padding:12px 28px;font-size:15px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:6px;">${label}</a>
      </td>
    </tr>
  </table>`;
}

function infoBox(title: string, value: string) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0;background:#fafafa;border:1px solid ${BORDER};border-radius:6px;">
    <tr><td style="padding:14px 18px;">
      <p style="margin:0 0 4px;font-size:12px;text-transform:uppercase;letter-spacing:0.5px;color:${MUTED};">${title}</p>
      <p style="margin:0;font-size:18px;font-weight:bold;color:${INK};">${value}</p>
    </td></tr>
  </table>`;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const fmtAmount = (cents: number) => `$${(cents / 100).toFixed(2)}`;

// ───────────────────────────── Senders ─────────────────────────────

export async function sendVerificationEmail(email: string, firstName: string, verifyUrl: string) {
  const html = layout({
    preheader: "Confirm your email address",
    body:
      h1("Verify your email address") +
      para(`Hi ${escapeHtml(firstName)},`) +
      para("Welcome to Die Mobiliar. Please confirm that this email address belongs to you by clicking the button below. The link is valid for 24 hours.") +
      button("Verify email address", verifyUrl) +
      muted(`If the button doesn't work, paste this link into your browser:<br/><a href="${verifyUrl}" style="color:${BRAND};word-break:break-all;">${verifyUrl}</a>`) +
      muted("If you didn't create an account, you can ignore this email."),
  });
  await sendEmail(email, "Verify your email address", html, `Hi ${firstName}, verify your email address: ${verifyUrl}`);
}

export async function sendCreditEmail(email: string, firstName: string, creditedCents: number, newBalanceCents: number) {
  const html = layout({
    preheader: `${fmtAmount(creditedCents)} was credited to your account`,
    body:
      h1("Your account was credited") +
      para(`Hi ${escapeHtml(firstName)},`) +
      para(`An amount was credited to your wallet by our support team.`) +
      infoBox("Amount credited", fmtAmount(creditedCents)) +
      para(`Your new balance is <strong>${fmtAmount(newBalanceCents)}</strong>.`) +
      button("View dashboard", `${getEnv().APP_URL.replace(/\/$/, "")}/dashboard`) +
      muted("If you didn't expect this credit, please contact support."),
  });
  await sendEmail(
    email,
    `${fmtAmount(creditedCents)} credited to your account`,
    html,
    `Hi ${firstName}, ${fmtAmount(creditedCents)} was credited to your account. New balance: ${fmtAmount(newBalanceCents)}.`
  );
}

export async function sendDocumentReceivedEmail(email: string, firstName: string, docLabel: string, fileName: string) {
  const dashboard = `${getEnv().APP_URL.replace(/\/$/, "")}/dashboard/documents`;
  const html = layout({
    preheader: `We received your document: ${docLabel}`,
    body:
      h1("Document received") +
      para(`Hi ${escapeHtml(firstName)},`) +
      para(`We received <strong>${escapeHtml(docLabel)}</strong> (${escapeHtml(fileName)}) and it is now awaiting review by our team. We'll let you know as soon as it's verified.`) +
      button("View documents", dashboard) +
      muted("You'll get another email once the review is complete."),
  });
  await sendEmail(email, "Document received — awaiting review", html, `Hi ${firstName}, we received ${docLabel} (${fileName}); it is awaiting review.`);
}

export async function sendDocumentStatusEmail(
  email: string,
  firstName: string,
  docLabel: string,
  status: "IN_REVIEW" | "VERIFIED" | "NOT_VERIFIED"
) {
  const dashboard = `${getEnv().APP_URL.replace(/\/$/, "")}/dashboard/documents`;
  const map = {
    VERIFIED: { heading: "Document verified", line: "was reviewed and <strong>verified</strong>.", subject: "Document verified" },
    NOT_VERIFIED: { heading: "Document rejected", line: "could <strong>not be verified</strong>. Please upload a clearer copy.", subject: "Document rejected" },
    IN_REVIEW: { heading: "Document under review", line: "is now under review by our team.", subject: "Document under review" },
  } as const;
  const m = map[status];
  const html = layout({
    preheader: `${docLabel} — ${m.heading.toLowerCase()}`,
    body:
      h1(m.heading) +
      para(`Hi ${escapeHtml(firstName)},`) +
      para(`Your document <strong>${escapeHtml(docLabel)}</strong> ${m.line}`) +
      button("View documents", dashboard),
  });
  await sendEmail(email, m.subject, html, `Hi ${firstName}, your document ${docLabel} status changed: ${m.heading}.`);
}
