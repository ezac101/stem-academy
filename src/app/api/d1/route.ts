import { NextResponse } from "next/server";
import { authorizeD1Proxy, type D1ProxyBody } from "@/lib/d1-proxy";
import type { Bind } from "@/lib/db";

type D1Like = {
  prepare: (sql: string) => {
    bind: (...values: Bind[]) => {
      run: () => Promise<unknown>;
      all: <T>() => Promise<{ results?: T[] }>;
    };
  };
  batch: (statements: unknown[]) => Promise<unknown>;
};

async function workerDb(): Promise<D1Like | null> {
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    return (env as { DB?: D1Like }).DB ?? null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  if (!authorizeD1Proxy(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await workerDb();
  if (!db) {
    return NextResponse.json(
      { error: "This /api/d1 proxy only runs on the Cloudflare Worker with D1 bound." },
      { status: 503 }
    );
  }

  let body: D1ProxyBody;
  try {
    body = (await request.json()) as D1ProxyBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  try {
    if ("batch" in body && Array.isArray(body.batch)) {
      await db.batch(
        body.batch.map((s) => db.prepare(s.sql).bind(...(s.params ?? [])))
      );
      return NextResponse.json({ ok: true });
    }

    if (!("sql" in body) || typeof body.sql !== "string") {
      return NextResponse.json({ error: "Missing sql" }, { status: 400 });
    }

    const { results } = await db.prepare(body.sql).bind(...(body.params ?? [])).all();
    return NextResponse.json({ results: results ?? [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : "D1 query failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}