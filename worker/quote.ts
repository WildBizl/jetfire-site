// Validation for project requests from the homepage form.
// The allowed values match the buttons in public/index.html.

export const PROJECT_TYPES = ['App', 'Website', 'App and website', 'Not sure yet'] as const;
export const BUDGETS = ['Under $5k', '$5k–$15k', '$15k–$40k', '$40k+', 'Not sure'] as const;
export const TIMELINES = ['As soon as possible', '1–3 months', '3–6 months', 'Flexible'] as const;
export const FEATURES = [
  'User accounts',
  'Payments',
  'Bookings',
  'Push notifications',
  'Online store',
  'Admin dashboard',
  'Maps and location',
  'Chat',
] as const;

export interface Quote {
  name: string;
  email: string;
  phone: string | null;
  business: string | null;
  projectType: (typeof PROJECT_TYPES)[number];
  features: string | null;
  budget: string | null;
  timeline: string | null;
  idea: string | null;
}

type Result = { ok: true; quote: Quote } | { ok: false; error: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function field(form: FormData, name: string, max: number): string | null {
  const value = String(form.get(name) ?? '').replace(/\s+/g, ' ').trim();
  if (!value) return null;
  return value.slice(0, max);
}

/** A value from a fixed list, or null when empty or not on the list. */
function oneOf(form: FormData, name: string, allowed: readonly string[]): string | null {
  const value = field(form, name, 60);
  return value && allowed.includes(value) ? value : null;
}

export function parseQuote(form: FormData): Result {
  const name = field(form, 'name', 120);
  const email = field(form, 'email', 200);
  const projectType = field(form, 'project_type', 40);

  if (!projectType || !(PROJECT_TYPES as readonly string[]).includes(projectType)) {
    return { ok: false, error: 'Choose what you’d like us to build.' };
  }
  if (!name) return { ok: false, error: 'Enter your name.' };
  if (!email || !EMAIL.test(email)) return { ok: false, error: 'Enter a valid email address.' };

  // Features arrive as a comma-separated list; keep only known ones.
  const features = String(form.get('features') ?? '')
    .split(',')
    .map((f) => f.trim())
    .filter((f) => (FEATURES as readonly string[]).includes(f));

  return {
    ok: true,
    quote: {
      name,
      email,
      phone: field(form, 'phone', 40),
      business: field(form, 'business', 160),
      projectType: projectType as Quote['projectType'],
      features: features.length ? features.join(', ') : null,
      budget: oneOf(form, 'budget', BUDGETS),
      timeline: oneOf(form, 'timeline', TIMELINES),
      // Keep line breaks in the idea description.
      idea: String(form.get('idea') ?? '').trim().slice(0, 4000) || null,
    },
  };
}
