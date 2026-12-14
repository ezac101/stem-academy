import fs from "node:fs";
import path from "node:path";

export type Bind = string | number | null;

type D1Like = {
  prepare: (sql: string) => {
    bind: (...values: Bind[]) => {
      run: () => Promise<unknown>;
      all: <T>() => Promise<{ results?: T[] }>;
      first: <T>() => Promise<T | null>;
    };
  };
  batch: (statements: unknown[]) => Promise<unknown>;
};

export type Db = {
  run(sql: string, binds?: Bind[]): Promise<void>;
  all<T>(sql: string, binds?: Bind[]): Promise<T[]>;
  first<T>(sql: string, binds?: Bind[]): Promise<T | null>;
  batch(statements: { sql: string; binds?: Bind[] }[]): Promise<void>;
};

function localSqlitePath() {
  const dir = path.join(process.cwd(), "data");
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, "stem.sqlite");
}

async function d1Db(): Promise<Db | null> {
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    const database = (env as { DB?: D1Like }).DB;
    if (!database) return null;
    return {
      async run(sql: string, binds: Bind[] = []) {
        await database.prepare(sql).bind(...binds).run();
      },
      async all<T>(sql: string, binds: Bind[] = []) {
        const { results } = await database.prepare(sql).bind(...binds).all<T>();
        return results ?? [];
      },
      async first<T>(sql: string, binds: Bind[] = []) {
        return (await database.prepare(sql).bind(...binds).first<T>()) ?? null;
      },
      async batch(statements) {
        await database.batch(
          statements.map((s) => database.prepare(s.sql).bind(...(s.binds ?? [])))
        );
      }
    };
  } catch {
    return null;
  }
}

function sqliteDb(): Db {
  const Database = require("better-sqlite3") as typeof import("better-sqlite3");
  const database = new Database(localSqlitePath());
  database.pragma("foreign_keys = ON");
  return {
    async run(sql: string, binds: Bind[] = []) {
      database.prepare(sql).run(...binds);
    },
    async all<T>(sql: string, binds: Bind[] = []) {
      return database.prepare(sql).all(...binds) as T[];
    },
    async first<T>(sql: string, binds: Bind[] = []) {
      return (database.prepare(sql).get(...binds) as T | undefined) ?? null;
    },
    async batch(statements) {
      const tx = database.transaction(() => {
        for (const s of statements) database.prepare(s.sql).run(...(s.binds ?? []));
      });
      tx();
    }
  };
}

export async function getDb(): Promise<Db> {
  return (await d1Db()) ?? sqliteDb();
}
