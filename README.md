# STEM Academy — Result Management

Enter scores, manage pupil records, and print end-of-term report sheets for STEM Academy Jos.

## Hosting

**Vercel** hosts the UI. **Cloudflare D1** is the database. The Worker at `https://stem-academy.ezac101.workers.dev` already has D1 bound; Vercel sends queries there instead of using a Cloudflare account ID or API token.

### Vercel env

| Name | Value |
|------|--------|
| `D1_WORKER_URL` | `https://stem-academy.ezac101.workers.dev` |
| `D1_PROXY_SECRET` | Same secret as on the Worker |
| `ADMIN_PASSWORD` | Staff login |
| `SESSION_SECRET` | Random string |

### Worker secret (once)

```bash
npx wrangler secret put D1_PROXY_SECRET
```

Use the **same** value as Vercel. Then `npm run deploy` so `/api/d1` is live on the Worker.

## Local development

```bash
npm install
npm run db:migrate
npm run dev
```

To use production D1 locally, set `D1_WORKER_URL` and `D1_PROXY_SECRET` in `.env.local`.