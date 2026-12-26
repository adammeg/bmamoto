import "server-only";
import nodemailer from "nodemailer";
import {
  escapeHtml,
  sanitizeHeaderValue,
  sanitizeMultiline,
  type ContactInput,
} from "@/lib/validation";

export class SmtpConfigurationError extends Error {
  constructor() {
    super("SMTP_CONFIGURATION_MISSING");
    this.name = "SmtpConfigurationError";
  }
}

function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim() ?? "";
  const password = process.env.SMTP_PASSWORD ?? "";
  const from = process.env.SMTP_FROM?.trim();
  const contactEmail = process.env.CONTACT_EMAIL?.trim();
  const port = Number(process.env.SMTP_PORT ?? "587");
  const secure = process.env.SMTP_SECURE === "true";

  if (
    !host ||
    !from ||
    !contactEmail ||
    !Number.isInteger(port) ||
    port <= 0 ||
    port > 65535 ||
    !/^[^\r\n<>]+@[^\r\n<>]+\.[^\r\n<>]+$/.test(from) ||
    !/^[^\r\n<>]+@[^\r\n<>]+\.[^\r\n<>]+$/.test(contactEmail)
  ) {
    throw new SmtpConfigurationError();
  }

  return { host, port, secure, user, password, from, contactEmail };
}

function buildText(input: ContactInput): string {
  return [
    "Nouvelle demande envoyée depuis le site BMA Motos",
    "----------------------------------------------",
    "",
    `Nom et prénom : ${sanitizeMultiline(input.name)}`,
    `Téléphone : ${sanitizeMultiline(input.phone)}`,
    `E-mail : ${sanitizeMultiline(input.email)}`,
    `Modèle concerné : ${sanitizeMultiline(input.model || "Aucun modèle précisé")}`,
    `Sujet : ${input.subject}`,
    "",
    "Message :",
    sanitizeMultiline(input.message),
    "",
    "----------------------------------------------",
    "Consentement au traitement des données : accepté",
  ].join("\n");
}

function buildHtml(input: ContactInput): string {
  const rows: Array<[string, string]> = [
    ["Nom et prénom", sanitizeMultiline(input.name)],
    ["Téléphone", sanitizeMultiline(input.phone)],
    ["E-mail", sanitizeMultiline(input.email)],
    ["Modèle concerné", sanitizeMultiline(input.model || "Aucun modèle précisé")],
    ["Sujet", input.subject],
  ];

  const rowsHtml = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 16px 8px 0;color:#6b7280;font-size:13px;white-space:nowrap;vertical-align:top">${escapeHtml(label)}</td><td style="padding:8px 0;color:#111827;font-size:14px;vertical-align:top">${escapeHtml(value)}</td></tr>`,
    )
    .join("");

  return `<!doctype html>
<html lang="fr">
  <body style="margin:0;padding:24px;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif">
    <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb">
      <div style="background:#080808;padding:20px 24px;color:#ffffff">
        <div style="font-size:18px;font-weight:700;letter-spacing:1px">BMA MOTOS</div>
        <div style="font-size:11px;letter-spacing:2px;color:#b5bbc3;margin-top:4px">BEST MOTO ADVANCED — NOUVELLE DEMANDE</div>
      </div>
      <div style="padding:24px">
        <table role="presentation" style="width:100%;border-collapse:collapse">${rowsHtml}</table>
        <div style="margin-top:20px;padding-top:16px;border-top:1px solid #e5e7eb">
          <div style="color:#6b7280;font-size:13px;margin-bottom:8px">Message</div>
          <div style="color:#111827;font-size:14px;line-height:1.65;white-space:pre-wrap">${escapeHtml(sanitizeMultiline(input.message))}</div>
        </div>
        <p style="margin:24px 0 0;color:#9ca3af;font-size:12px">Le consentement au traitement des données a été donné par l’expéditeur. Répondez directement à cet e-mail pour lui répondre.</p>
      </div>
    </div>
  </body>
</html>`;
}

export async function sendContactEmail(input: ContactInput): Promise<void> {
  const config = getSmtpConfig();

  const transport = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    ...(config.user && config.password
      ? { auth: { user: config.user, pass: config.password } }
      : {}),
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
    tls: { minVersion: "TLSv1.2" },
  });

  const replyTo = sanitizeHeaderValue(input.email);
  const subject = `[BMA Motos] ${sanitizeHeaderValue(input.subject)}`;

  await transport.sendMail({
    from: config.from,
    to: config.contactEmail,
    replyTo,
    subject,
    text: buildText(input),
    html: buildHtml(input),
  });
}
