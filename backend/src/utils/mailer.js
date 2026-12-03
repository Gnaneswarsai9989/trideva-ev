import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const transport = env.smtp.enabled
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: { user: env.smtp.user, pass: env.smtp.pass },
    })
  : null;

export async function sendMail({ subject, lines, replyTo }) {
  if (!transport) return false;
  await transport.sendMail({
    from: { name: "Trideva EV Website", address: env.smtp.from },
    to: env.smtp.notify,
    replyTo,
    subject: subject.replace(/[\r\n]+/g, " ").slice(0, 200),
    text: lines.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n"),
  });
  return true;
}

/** Never delays or fails the customer's request if email is down. */
export function notify(mail) {
  sendMail(mail).catch((err) => console.error("Email notification failed:", err.message));
}
