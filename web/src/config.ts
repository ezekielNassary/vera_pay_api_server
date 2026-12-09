const env = import.meta.env;

/** API origin used by the footer status pill. Empty during local builds without it. */
export const API_BASE: string = (env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

/** Replace with the real inbox before launch — it is the only contact route on the page. */
export const CONTACT_EMAIL: string = env.VITE_CONTACT_EMAIL || 'hello@verapay.co.tz';

export const CONTACT_MAILTO = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
  'VeraPay merchant onboarding',
)}`;
