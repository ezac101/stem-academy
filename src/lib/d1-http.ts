import { d1HttpEnv } from "./d1-config";

export type Bind = string | number | null;

export type Db = {
  run(sql: string, binds?: Bind[]): Promise<void>;
  all<T>(sql: string, binds?: Bind[]): Promise<T[]>;
  first<T>(sql: string, binds?: Bind[]): Promise<T | null>;
  batch(statements: { sql: string; binds?: Bind[] }[]): Promise<void>;
};

type D1QueryChunk = {
  results?: Record<string, unknown>[];
  meta?: { changes?: number };
  success?: boolean;
};

type D1ApiResponse = {
  success: boolean;
  errors?: { message: string }[];
  result?: D1QueryChunk[];
};

export function createD1HttpDb(cfg: NonNullable<ReturnType<typeof d1HttpEnv>>): Db {
  const url = `https://api.cloudflare.com/client/v4/accounts/${cfg.accountId}/d1/database/${cfg.databaseId}/query`;

  async function d1Request(body: unknown): Promise<D1QueryChunk[]> {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.apiToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });
    const payload = (await res.json()) as D1ApiResponse;
    if (!payload.success) {
      const msg =
        payload.errors?.map((e) => e.message).join("; ") ?? `D1 HTTP ${res.status}`;
      throw new Error(msg);
    }
    return payload.result ?? [];
  }

  return {
    async run(sql: string, binds: Bind[] = []) {
      await d1Request({ sql, params: binds });
    },
    async all<T>(sql: string, binds: Bind[] = []) {
      const chunks = await d1Request({ sql, params: binds });
      return (chunks[0]?.results ?? []) as T[];
    },
    async first<T>(sql: string, binds: Bind[] = []) {
      const rows = await this.all<T>(sql, binds);
      return rows[0] ?? null;
    },
    async batch(statements) {
      await d1Request({
        batch: statements.map((s) => ({ sql: s.sql, params: s.binds ?? [] }))
      });
    }
  };
}

let cachedRemoteDb: Db | null = null;

export function getD1HttpDb(): Db | null {
  const cfg = d1HttpEnv();
  if (!cfg) return null;
  if (!cachedRemoteDb) cachedRemoteDb = createD1HttpDb(cfg);
  return cachedRemoteDb;
}