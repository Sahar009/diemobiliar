import { loadEnvConfig } from "@next/env";
import nodemailer from "nodemailer";

loadEnvConfig(process.cwd());

const {
  SMTP_HOST, SMTP_PORT, SMTP_USER,
  SMTP_PASSWORD, SMTP_SECURE, EMAIL_FROM,
} = process.env;

const to = process.argv[2] ?? "devsahar09@gmail.com";

const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: Number(SMTP_PORT ?? 587),
  secure: SMTP_SECURE === "true" || SMTP_SECURE === "1",
  auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined,
});

async function main() {
  const info = await transporter.sendMail({
    from: EMAIL_FROM,
    to,
    subject: "Test mail — Die Mobiliar",
    text: "If you can read this, SMTP is working.",
    html: "<p>If you can read this, <strong>SMTP is working</strong>.</p>",
  });
  console.log("Sent:", info.messageId, info.response);
}

main().catch((err) => {
  console.error("Send failed:", err);
  process.exit(1);
});
