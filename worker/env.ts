export interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  TURNSTILE_SECRET?: string;
  RESEND_API_KEY?: string;
  /** Where new project requests are emailed. */
  NOTIFY_TO: string;
  /** Sender address; its domain must be verified with Resend. */
  NOTIFY_FROM: string;
}
