// POST /api/quote: project requests from the homepage form.
import type { Env } from '../env';
import { sendEmail } from '../email';
import { json, redirect } from '../http';
import { parseQuote, type Quote } from '../quote';

export async function handleQuote(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const wantsJson = (request.headers.get('Accept') ?? '').includes('application/json');
  const done = () => (wantsJson ? json({ ok: true }) : redirect('/?sent=1#contact'));
  const fail = (error: string, status = 400) =>
    wantsJson ? json({ ok: false, error }, status) : redirect('/?problem=1#contact');

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail('The form data could not be read. Try again.');
  }

  // Bots tend to fill every field, including the hidden one. Pretend success.
  if (String(form.get('website') ?? '').trim() !== '') return done();

  const parsed = parseQuote(form);
  if (!parsed.ok) return fail(parsed.error);
  const quote = parsed.quote;

  const ip = request.headers.get('CF-Connecting-IP') ?? undefined;
  const human = await verifyTurnstile(env, String(form.get('cf-turnstile-response') ?? ''), ip);
  if (!human) return fail('The spam check didn’t pass. Reload the page and try again.', 403);

  const sourcePage = request.headers.get('Referer') ?? null;
  let leadId: number | null = null;
  try {
    const row = await env.DB.prepare(
      `INSERT INTO leads (name, email, phone, business, project_type, features, budget, timeline, idea, source_page)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10) RETURNING id`,
    )
      .bind(
        quote.name, quote.email, quote.phone, quote.business, quote.projectType,
        quote.features, quote.budget, quote.timeline, quote.idea, sourcePage,
      )
      .first<{ id: number }>();
    leadId = row?.id ?? null;
  } catch (err) {
    console.error('lead insert failed', err);
    // Still try to email so the request isn't lost.
  }

  const sent = await sendEmail(env, {
    to: [env.NOTIFY_TO],
    replyTo: quote.email,
    subject: `New project request: ${quote.projectType} – ${quote.name}`,
    text: formatQuote(quote, leadId),
  });
  if (leadId === null && !sent) {
    return fail(`Your request couldn’t be saved. Email us at ${env.NOTIFY_TO} instead.`, 500);
  }
  if (leadId !== null && sent) {
    ctx.waitUntil(env.DB.prepare('UPDATE leads SET notified = 1 WHERE id = ?1').bind(leadId).run().then(() => undefined));
  }

  return done();
}

function formatQuote(quote: Quote, leadId: number | null): string {
  const lines = [
    ['Name', quote.name],
    ['Email', quote.email],
    ['Phone', quote.phone],
    ['Business', quote.business],
    ['Project', quote.projectType],
    ['Features', quote.features],
    ['Budget', quote.budget],
    ['Launch', quote.timeline],
    ['Idea', quote.idea],
  ].filter(([, v]) => v) as [string, string][];
  return lines.map(([k, v]) => `${k}: ${v}`).join('\n') + (leadId ? `\n\nLead #${leadId}` : '');
}

async function verifyTurnstile(env: Env, token: string, ip?: string): Promise<boolean> {
  if (!env.TURNSTILE_SECRET) {
    console.warn('TURNSTILE_SECRET is not set; skipping the spam check');
    return true;
  }
  if (!token) return false;
  const body = new FormData();
  body.append('secret', env.TURNSTILE_SECRET);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch (err) {
    console.error('turnstile verify failed', err);
    return false;
  }
}
