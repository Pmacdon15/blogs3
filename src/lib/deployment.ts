/**
 * Whether this is local development: a dev server (`next dev`), with
 * `VERCEL_ENV` unset or "development".
 *
 * Auth fails open (no admin list, no OAuth client allowlist) only here.
 * Vercel preview deployments ("preview") and any other value count as
 * production and fail closed: a preview has a public URL, often shares the
 * production database, and anyone can sign up through Clerk. A production
 * build (`next start`, NODE_ENV=production) also fails closed, so a server
 * that runs without `VERCEL_ENV` (self-hosted, or with Vercel's system
 * environment variables turned off) never makes every signed-in user an
 * admin.
 */
export function isLocalDevelopment(): boolean {
  if (process.env.NODE_ENV === "production") return false;
  const env = process.env.VERCEL_ENV?.trim();
  return !env || env === "development";
}
