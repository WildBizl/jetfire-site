import type { Env } from './env';

interface Message {
  to: string[];
  subject: string;
  text: string;
  replyTo?: string;
}

/** Sends a plain-text email through Resend. Returns false if email isn't configured or fails. */
export async function sendEmail(env: Env, msg: Message): Promise<boolean> {
  if (!env.RESEND_API_KEY) {
    console.warn('RESEND_API_KEY is not set; email not sent:', msg.subject);
    return false;
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.NOTIFY_FROM,
        to: msg.to,
        reply_to: msg.replyTo,
        subject: msg.subject,
        text: msg.text,
      }),
    });
    if (!res.ok) console.error('email send failed', res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error('email send failed', err);
    return false;
  }
}
