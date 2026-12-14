export const D1_PROXY_PATH = "/api/d1";
export const DEFAULT_D1_WORKER_URL = "https://stem-academy.ezac101.workers.dev";

export type D1ProxyBody =
  | { sql: string; params?: (string | number | null)[] }
  | { batch: { sql: string; params?: (string | number | null)[] }[] };

export function d1ProxySecret() {
  return process.env.D1_PROXY_SECRET ?? "";
}

export function d1WorkerOrigin() {
  const raw = process.env.D1_WORKER_URL ?? DEFAULT_D1_WORKER_URL;
  return raw.replace(/\/$/, "");
}

export function authorizeD1Proxy(header: string | null) {
  const secret = d1ProxySecret();
  if (!secret) return false;
  const expected = `Bearer ${secret}`;
  if (header?.length !== expected.length) return false;
  let ok = 0;
  for (let i = 0; i < expected.length; i++) ok |= header.charCodeAt(i) ^ expected.charCodeAt(i);
  return ok === 0;
}