import { D1_PROXY_PATH, d1ProxySecret, d1WorkerOrigin, type D1ProxyBody } from "./d1-proxy";
import type { Bind, Db } from "./d1-http";

let cached: Db | null = null;

export function getD1WorkerDb(): Db | null {
  const secret = d1ProxySecret();
  if (!secret) return null;
  if (cached) return cached;

  const endpoint = `${d1WorkerOrigin()}${D1_PROXY_PATH}`;

  async function call(body: D1ProxyBody): Promise<{ results?: Record<string, unknown>[] }> {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });
    const payload = (await res.json()) as { results?: Record<string, unknown>[]; error?: string };
    if (!res.ok) {
      throw new Error(payload.error ?? `D1 worker ${res.status}`);
    }
    return payload;
  }

  cached = {
    async run(sql: string, binds: Bind[] = []) {
      await call({ sql, params: binds });
    },
    async all<T>(sql: string, binds: Bind[] = []) {
      const payload = await call({ sql, params: binds });
      return (payload.results ?? []) as T[];
    },
    async first<T>(sql: string, binds: Bind[] = []) {
      const rows = await this.all<T>(sql, binds);
      return rows[0] ?? null;
    },
    async batch(statements) {
      await call({
        batch: statements.map((s) => ({ sql: s.sql, params: s.binds ?? [] }))
      });
    }
  };

  return cached;
}