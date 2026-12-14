import fs from "node:fs";
import path from "node:path";
import { D1_HTTP_SETUP_HINT, remoteD1Required } from "./d1-config";
import { getD1HttpDb, type Bind, type Db } from "./d1-http";
import { getD1WorkerDb } from "./d1-worker";

export type { Bind, Db };

type SqliteHandle = InstanceType<typeof import("better-sqlite3")>;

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

function localSqlitePath() {
  if (process.env.SQLITE_PATH) return process.env.SQLITE_PATH;
  const dir = path.join(process.cwd(), "data");
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, "stem.sqlite");
}

function applySqliteMigrations(database: SqliteHandle) {
  const exists = database
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='school_settings'")
    .get();
  if (!exists) {
    const dir = path.join(process.cwd(), "migrations");
    const files = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".sql"))
      .sort();
    for (const file of files) {
      database.exec(fs.readFileSync(path.join(dir, file), "utf8"));
    }
  }
  const cols = database.prepare("PRAGMA table_info(reports)").all() as { name: string }[];
  const names = new Set(cols.map((c) => c.name));
  if (!names.has("teacher_comment")) {
    database.exec("ALTER TABLE reports ADD COLUMN teacher_comment TEXT NOT NULL DEFAULT ''");
  }
  if (!names.has("principal_comment")) {
    database.exec("ALTER TABLE reports ADD COLUMN principal_comment TEXT NOT NULL DEFAULT ''");
  }
}

let sqliteDbInstance: SqliteHandle | null = null;
let sqliteReady: Promise<SqliteHandle> | null = null;

async function openSqlite(): Promise<SqliteHandle> {
  if (!sqliteReady) {
    sqliteReady = (async () => {
      const DatabaseCtor = require("better-sqlite3") as typeof import("better-sqlite3");
      if (!sqliteDbInstance) {
        sqliteDbInstance = new DatabaseCtor(localSqlitePath());
        sqliteDbInstance.pragma("foreign_keys = ON");
      }
      applySqliteMigrations(sqliteDbInstance);
      return sqliteDbInstance;
    })();
  }
  return sqliteReady;
}

async function d1BindingDb(): Promise<Db | null> {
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

async function sqliteDb(): Promise<Db> {
  const database = await openSqlite();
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

/** Workers D1 binding → Workers proxy URL (Vercel) → D1 HTTP API → local SQLite (dev). */
export async function getDb(): Promise<Db> {
  const binding = await d1BindingDb();
  if (binding) return binding;

  const viaWorker = getD1WorkerDb();
  if (viaWorker) return viaWorker;

  const remote = getD1HttpDb();
  if (remote) return remote;

  if (remoteD1Required()) {
    throw new Error(
      `Remote D1 is required. Set D1_WORKER_URL (e.g. ${process.env.D1_WORKER_URL ?? "https://stem-academy.ezac101.workers.dev"}) and D1_PROXY_SECRET. ${D1_HTTP_SETUP_HINT}`
    );
  }

  return sqliteDb();
}