// Sends mail through your company mailbox over SMTP (Nodemailer). Plain text only.
import nodemailer from 'nodemailer';

let transport;

export function mailConfigured() {
  return Boolean(
    process.env.MAIL_MAILER === 'smtp' &&
    process.env.MAIL_HOST &&
    process.env.MAIL_PORT &&
    process.env.MAIL_USERNAME &&
    process.env.MAIL_PASSWORD &&
    process.env.MAIL_FROM_ADDRESS,
  );
}

// where enquiries go: MAIL_ADMIN_TO, or the sending mailbox if that is not set
export const adminAddress = () => process.env.MAIL_ADMIN_TO || process.env.MAIL_FROM_ADDRESS || '';

// one transport, reused for every email
function getTransport() {
  if (!transport) {
    const encryption = (process.env.MAIL_ENCRYPTION || '').toLowerCase();
    transport = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: Number(process.env.MAIL_PORT),
      secure: encryption === 'ssl', // ssl = port 465
      requireTLS: encryption === 'tls', // tls = port 587 (STARTTLS)
      auth: { user: process.env.MAIL_USERNAME, pass: process.env.MAIL_PASSWORD },
    });
  }
  return transport;
}

export async function sendMail({ to, subject, text, replyTo }) {
  await getTransport().sendMail({
    from: {
      name: process.env.MAIL_FROM_NAME || 'USImportdata',
      address: process.env.MAIL_FROM_ADDRESS,
    },
    to,
    subject,
    text,
    replyTo,
  });
}
