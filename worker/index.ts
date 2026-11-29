// Cloudflare Worker for jetfireapps.com.
// Only /api/* reaches this code (see "run_worker_first" in wrangler.jsonc);
// every other request is served straight from the static site in ./public.

import type { Env } from './env';
import { HttpError, json } from './http';
import { handleQuote } from './routes/quote';

export type { Env };

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);

    try {
      // Reject cross-site requests that change data.
      if (!['GET', 'HEAD'].includes(request.method)) {
        const origin = request.headers.get('Origin');
        if (origin && origin !== url.origin) throw new HttpError(403, 'Cross-site requests aren’t allowed.');
      }

      if (url.pathname === '/api/quote' || url.pathname === '/api/quote/') {
        if (request.method !== 'POST') {
          return json({ ok: false, error: 'Use POST to send a project request.' }, 405, { Allow: 'POST' });
        }
        return await handleQuote(request, env, ctx);
      }
      throw new HttpError(404, 'Not found.');
    } catch (err) {
      if (err instanceof HttpError) return json({ ok: false, error: err.message }, err.status);
      console.error('unhandled error', err);
      return json({ ok: false, error: 'Something went wrong on our side. Try again in a minute.' }, 500);
    }
  },
} satisfies ExportedHandler<Env>;
