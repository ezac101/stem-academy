import fs from "node:fs";
import path from "node:path";

const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
const databaseId =
  process.env.CLOUDFLARE_D1_DATABASE_ID ??
  process.env.D1_DATABASE_ID ??
  "b1982840-2e20-492f-a83d-190cd5cb29db";
const apiToken = process.env.CLOUDFLARE_API_TOKEN;

if (!accountId || !databaseId || !apiToken) {
  console.error(
    "Set CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_D1_DATABASE_ID (or D1_DATABASE_ID), and CLOUDFLARE_API_TOKEN."
  );
  process.exit(1);
}

const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${databaseId}/query`;
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const dir = path.join(root, "migrations");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();

async function d1(sql) {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ sql })
  });
  const payload = await res.json();
  if (!payload.success) {
    console.error(payload.errors ?? payload);
    throw new Error(`Failed: ${files.find(() => true)}`);
  }
}

for (const file of files) {
  const sql = fs.readFileSync(path.join(dir, file), "utf8");
  console.log(`Applying ${file}…`);
  await d1(sql);
}

console.log("Done.");