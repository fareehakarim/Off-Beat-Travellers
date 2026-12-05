// Optional e-mail notifications. If SMTP_* variables are not set, the site
// still works: submissions are saved to /data and logged to the console.
import nodemailer from 'nodemailer';

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, NOTIFY_EMAIL, MAIL_FROM } = process.env;

const transporter =
  SMTP_HOST && SMTP_USER && SMTP_PASS
    ? nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT) || 587,
        secure: Number(SMTP_PORT) === 465,
        auth: { user: SMTP_USER, pass: SMTP_PASS },
      })
    : null;

export const mailEnabled = Boolean(transporter && NOTIFY_EMAIL);

export async function notify(subject, fields) {
  const text = Object.entries(fields)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');
  if (!mailEnabled) {
    console.log(`\n[notify] ${subject}\n${text}\n`);
    return;
  }
  try {
    await transporter.sendMail({
      from: MAIL_FROM || SMTP_USER,
      to: NOTIFY_EMAIL,
      replyTo: fields.Email,
      subject: `[Off-Beat Travellers] ${subject}`,
      text,
    });
  } catch (err) {
    // Never fail the visitor's request because e-mail is down.
    console.error('[notify] e-mail failed:', err.message);
  }
}
