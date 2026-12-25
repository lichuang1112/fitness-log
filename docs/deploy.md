# Deploying the API (BE-09)

Goal: a public HTTPS URL so the app can be demoed from any phone.

> **Using Tencent Cloud?** [`deploy-cloudbase.md`](deploy-cloudbase.md) covers CloudBase 云托管
> (serverless containers + CFS, the simplest option); [`deploy-tencent.md`](deploy-tencent.md)
> covers Lighthouse/CVM with Docker Compose + Caddy. The Render/Railway notes below remain the
> hosted-Git alternative.

The API is a single Node process with a SQLite file. **The file must live on a persistent disk**,
otherwise every deploy and every restart wipes the data — and the rubric's "data persisted" point
with it. Render only offers disks on paid instances (`starter`); Railway volumes work on the
Hobby trial credit. Both are fine. The repo ships a [`render.yaml`](../render.yaml) blueprint.

## Option A — Render (blueprint, ~5 minutes)

1. Push `main` to GitHub.
2. On <https://dashboard.render.com> choose **New → Blueprint**, pick this repository.
   Render reads `render.yaml` and proposes the `fitness-log-api` service.
3. Confirm the plan (`starter`, 1 GB disk mounted at `/var/data`) and click **Apply**.
   `JWT_SECRET` is generated for you, `DATABASE_FILE=/var/data/fitness.db` is already set.
4. Wait for the first deploy, then open `https://<service-name>.onrender.com/health` — it must
   return `{"status":"ok"}`.

> Free tier instead? Set `plan: free` and remove the `disk:` block from `render.yaml`. The URL
> works, but the database is ephemeral: run `npm run db:seed` in the Render Shell after each
> deploy, and do not use the free demo as the "data persisted" evidence.

## Option B — Railway (~5 minutes)

1. <https://railway.app> → **New Project → Deploy from GitHub** → this repository.
2. Service settings → **Root Directory** `server`, **Build** `npm install && npm run build`,
   **Start** `npm start`.
3. **Variables**: `NODE_ENV=production`, `JWT_SECRET=<32 random bytes>`, `CORS_ORIGIN=*`,
   `DATABASE_FILE=/data/fitness.db`, plus `NODE_VERSION=20`.
4. **Volumes** → add a volume, mount it at `/data`.
5. Open `/health` on the generated domain.

## Environment variables

| Variable | Required | Default | Notes |
| --- | --- | --- | --- |
| `NODE_ENV` | no | `development` | `production` also turns off stack-trace logging |
| `PORT` | no | `4000` | most platforms set this for you |
| `JWT_SECRET` | **yes** in production | dev placeholder | ≥ 16 chars; production refuses to boot without it |
| `JWT_EXPIRES_IN` | no | `7d` | |
| `DATABASE_FILE` | no | `data/fitness.db` | `server/`-relative unless absolute; use `/data/fitness.db` in production |
| `CORS_ORIGIN` | no | `*` | comma-separated origins, or `*`; Expo Go sends no Origin, so `*` is the easy demo setting |
| `AUTH_RATE_WINDOW_MS` / `AUTH_RATE_MAX` | no | 15 min / 30 | register + login only; failed attempts count |

## Redeploy procedure (one paragraph)

Push to `main` (or merge a PR). Render/Railway rebuild (`npm install && npm run build`, which also
copies `schema.sql` into `dist/`) and restart the service automatically. The schema is created or
updated on boot by `CREATE TABLE IF NOT EXISTS` in `src/db/schema.sql`, and the SQLite file on the
mounted disk is untouched. Verify `/health`, then hit one authenticated endpoint, e.g.
`curl -s -X POST https://<host>/api/auth/login -H 'content-type: application/json' -d '{"email":"demo@fitnesslog.app","password":"password123"}'`.
To refresh the demo data, open the platform shell and run `npm run db:seed -- --reset`.

## After the first deploy

1. Put the base URL into [`docs/api.md`](api.md) (the line marked *production*).
2. Point the app at it: `EXPO_PUBLIC_API_URL=https://<host>` in `mobile/.env`, then restart Expo.
3. Re-check the CORS setting if a web build is ever served from another origin.
4. Record the URL in the README so graders can find it.
