/** Same database as `stem-academy-db` in wrangler.jsonc / Workers deploy. */
export const STEM_ACADEMY_D1_DATABASE_ID = "b1982840-2e20-492f-a83d-190cd5cb29db";

export function remoteD1Required() {
  return process.env.VERCEL === "1" || process.env.REMOTE_D1 === "1";
}

export function d1HttpEnv() {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const databaseId =
    process.env.CLOUDFLARE_D1_DATABASE_ID ??
    process.env.D1_DATABASE_ID ??
    STEM_ACADEMY_D1_DATABASE_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;
  if (!accountId || !apiToken) return null;
  return { accountId, databaseId, apiToken };
}

export const D1_HTTP_SETUP_HINT =
  "Prefer D1_WORKER_URL + D1_PROXY_SECRET. Or set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN.";