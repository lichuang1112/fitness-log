# Deploying on Tencent CloudBase 云托管

Goal (BE-09): a public HTTPS URL for the API with the SQLite file on persistent storage — without
renting a server.

CloudBase 云托管 (CloudBase Run) builds the image from this repo's `server/Dockerfile`, runs the
container, gives you a public HTTPS domain and scales to zero when idle. The one thing it does
**not** give you is a disk: container files vanish on restart, so the SQLite file must live on a
[CFS file system](https://docs.cloudbase.net/run/deploy/configuring/storage/cfs) mounted into the
container. This guide walks through that.

Facts worth knowing:

- 云托管 is currently available in **Shanghai (`ap-shanghai`)** only.
- Every service gets a default HTTPS domain: `https://<service>-<random>.ap-shanghai.app.tcloudbase.com`.
- The API listens on **4000** (the Dockerfile exposes it); the platform does TLS for you, so Caddy
  and `docker-compose.yml` are irrelevant on this path.
- Instances may scale to zero. A cold start takes a few seconds — set the minimum instance count
  to 1 during the demo week if that matters.

## 1. Prepare the environment

1. Console <https://tcb.cloud.tencent.com> → create a CloudBase environment (pay-as-you-go,
   region **上海**), finish the 实名认证 prompt.
2. In the Tencent Cloud console (Shanghai region) make sure there is a **VPC + subnet**:
   <https://console.cloud.tencent.com/vpc>. If none exists, create one (e.g. `10.0.0.0/16`,
   subnet `10.0.1.0/24`).
3. Create a **CFS file system + mount point** in the same Shanghai VPC/subnet:
   <https://console.cloud.tencent.com/cfs>. Note the **文件系统 ID** (`cfs-…`) and
   **挂载点 ID** (`cfs-…` / `…`). CFS is billed by capacity separately from 云托管.

## 2. Build and deploy the service

### Option A — console + Git (easiest)

1. CloudBase console → **云托管** → **新建服务**, name `fitness-log-api`.
2. Choose code/Git deployment and bind GitHub → repository `lichuang1112/fitness-log`,
   branch `main`.
3. Build settings: **代码目录** `server`, **Dockerfile** `Dockerfile`, **端口** `4000`.
4. Deploy and wait for the revision to become healthy.

> If the Git form only accepts the repository root as build context, use the CLI with
> `--source ./server` instead (option B).

### Option B — CLI

```bash
npm install -g @cloudbase/cli
tcb login                       # opens the browser
cd fitness-log

tcb cloudrun deploy \
  -e <envId> -s fitness-log-api \
  --source ./server --port 4000 \
  --env-params '{"NODE_ENV":"production","JWT_SECRET":"<openssl rand -hex 32>","DATABASE_FILE":"/data/fitness.db","CORS_ORIGIN":"*","SEED_DEMO":"true"}' \
  --wait
```

`--env-params` replaces the whole environment-variable set, so include every variable each time.
The image is built by CloudBase (`amd64`); you do not need Docker locally.

## 3. Environment variables

Set these in 服务设置 → 环境变量 (or via `--env-params`):

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `JWT_SECRET` | `openssl rand -hex 32` output — **required**, at least 16 chars |
| `DATABASE_FILE` | `/data/fitness.db` (must be inside the CFS mount) |
| `CORS_ORIGIN` | `*` (Expo Go sends no Origin header; tighten if you add a web build) |
| `SEED_DEMO` | `true` on the first deploy to create the demo account, or leave it — seeding is idempotent |

## 4. Attach the VPC and the CFS disk

Do this before or right after the first deploy; without it the database is wiped on every
restart.

1. Service page → enable **私有网络 (VPC)** and pick the **same VPC and subnet** as the CFS file
   system.
2. Service page → **存储挂载** → enable → storage type **文件存储 CFS** → choose the
   **文件系统 ID** and **挂载点 ID** → remote directory `/` → permission **读写** →
   **实例挂载路径 `/data`** → save.
3. Redeploy / restart so the new revision picks the mount up.

Mount-path restrictions: `/`, `/proc`, `/sys`, `/dev`, `/var/run`, `/app/cert` cannot be mounted;
`/data` is fine, and the Dockerfile already expects `DATABASE_FILE=/data/fitness.db`.

## 5. Verify

```bash
DOMAIN=https://fitness-log-api-xxxx.ap-shanghai.app.tcloudbase.com   # from the service page

curl -s $DOMAIN/health
# {"status":"ok"}

curl -s -X POST $DOMAIN/api/auth/login \
  -H 'content-type: application/json' \
  -d '{"email":"demo@fitnesslog.app","password":"password123"}'
```

If that login fails, `SEED_DEMO=true` has not run yet — set it and redeploy.

Check the **访问策略** on the service includes **公网 (PUBLIC)**; otherwise only the console/VPC
can reach it.

## 6. Point the app at it

`mobile/.env`:

```bash
EXPO_PUBLIC_API_URL=https://<your-service>-<random>.ap-shanghai.app.tcloudbase.com
```

Restart Expo. Then write the URL into [`docs/api.md`](api.md) and the README.

## 7. Redeploy and data

- Git deployment: push to the bound branch → new revision.
- CLI: re-run the `tcb cloudrun deploy` command.
- The SQLite file stays at `/data/fitness.db` on CFS; the schema is applied on boot by
  `src/db/schema.sql` (`CREATE TABLE IF NOT EXISTS`).
- To reset the demo data, set `SEED_DEMO=reset` for one deploy (wipes users and workouts), then
  remove it or leave `SEED_DEMO=true` for the next fresh start.

## 8. Costs and scaling

- 云托管 bills by actual CPU/memory usage; with no traffic it scales to 0 and costs nothing for
  compute. Cold start is a few seconds.
- CFS is billed separately by capacity (order of ¥0.35 / GB / month).
- For the demo week, set 最小实例数 = 1 (持续运行) if you want zero cold start.

## 9. Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| Data disappears after restart or redeploy | CFS not mounted, or `DATABASE_FILE` is not under the mount path. Check 存储挂载 and set `DATABASE_FILE=/data/fitness.db` |
| Build fails on `apt-get` or `npm install` | The Dockerfile defaults to `mirrors.aliyun.com` and `registry.npmmirror.com`; check the build log — a transient network failure is the usual cause, redeploy |
| `better-sqlite3` build error | The build stage installs python3, make and g++ so it can compile; check the build log if it still fails |
| 502/503 on the first request | Cold start — retry, or set 最小实例数 1 |
| `401`/`404` from every route | Wrong base URL path — the API lives under `/api/*`, health is `/health` |
| Login from the phone fails | `EXPO_PUBLIC_API_URL` must be the `https://…app.tcloudbase.com` domain, not an internal address |

## Why not 云函数?

云函数 (SCF) instances have no persistent disk, so a SQLite file in `/tmp` is lost at any scale-in
event. Making the app serverless-scalable would mean replacing SQLite with CloudBase's MySQL,
i.e. rewriting the repository layer that `docs/api.md` (frozen) and the report are built around.
云托管 + CFS keeps the agreed SQLite design and only changes where the file lives.
