# Deploying on Tencent Cloud (Lighthouse / CVM)

Goal (BE-09): a public HTTPS URL for the API, with the SQLite file on persistent storage.

This guide deploys the whole stack with **Docker Compose**: the API container plus a
[Caddy](https://caddyserver.com) container that obtains a TLS certificate and reverse-proxies to
the API. Everything is defined in [`docker-compose.yml`](../docker-compose.yml).

> **Using CloudBase 云托管 instead?** See [`deploy-cloudbase.md`](deploy-cloudbase.md) — the same
> image runs there, with SQLite persisted on a CFS mount. This page is for the plain
> 轻量应用服务器 (Lighthouse) / CVM route.

## 0. Pick the server

| Item | Recommendation |
| --- | --- |
| Product | 轻量应用服务器 (Lighthouse) — simpler firewall/DNS than CVM |
| Spec | 2 vCPU / 2–4 GB RAM, 40 GB disk, 3 Mbps+ |
| Image | Ubuntu 22.04 LTS or 24.04 LTS |
| Region | **Hong Kong / Singapore** if you have no domain — no ICP filing needed. Mainland China regions require a filed domain before ports 80/443 serve a hostname |
| Cost | roughly ¥50–60/month (student discounts exist) |

## 1. Open the firewall

In the Lighthouse console → **Firewall**: allow TCP **22**, **80**, **443**. (CVM uses Security
Groups instead.) Without 80/443, Caddy cannot get a certificate.

## 2. Connect

Console → **Login**, or from your terminal:

```bash
ssh root@<SERVER_PUBLIC_IP>
```

## 3. Install Docker

```bash
curl -fsSL https://get.docker.com | sh -s -- --mirror Aliyun
systemctl enable --now docker
docker --version && docker compose version
```

If `docker compose` is missing: `apt-get update && apt-get install -y docker-compose-v2`.

Optional but recommended on Tencent Cloud — use the in-cloud Docker Hub mirror:

```bash
mkdir -p /etc/docker
cat > /etc/docker/daemon.json <<'EOF'
{ "registry-mirrors": ["https://mirror.ccs.tencentyun.com"] }
EOF
systemctl restart docker
```

## 4. Clone the repo

```bash
cd /opt
git clone https://github.com/lichuang1112/fitness-log.git
cd fitness-log
```

## 5. Configure `.env`

```bash
cp .env.example .env
sed -i "s|^JWT_SECRET=.*|JWT_SECRET=$(openssl rand -hex 32)|" .env
nano .env
```

Set `DOMAIN`:

- **With a domain** — add an A record `api.example.com → <SERVER_PUBLIC_IP>` at your DNS provider
  and set `DOMAIN=api.example.com`.
- **Without a domain** — use [sslip.io](https://sslip.io): the hostname `43-1-2-3.sslip.io`
  resolves to `43.1.2.3`. Set `DOMAIN=43-1-2-3.sslip.io` with your server's public IP, dashes
  instead of dots. Caddy still gets a real Let's Encrypt certificate.

The image build already defaults to the mainland mirrors `registry.npmmirror.com` and
`mirrors.aliyun.com`. If GitHub is unreachable from your server and better-sqlite3's prebuilt
download fails, add `BUILD_FROM_SOURCE=true` to `.env` so it compiles locally (the build stage
installs python3, make and g++). Building outside China? Set `NPM_REGISTRY` / `APT_MIRROR` back to
the upstream defaults in `.env`.

## 6. Start it

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f api caddy     # Ctrl-C to stop watching
```

The first build takes 2–5 minutes. Caddy requests the certificate a few seconds after it starts.

## 7. Verify

```bash
DOMAIN=$(grep '^DOMAIN=' .env | cut -d= -f2)
curl -s https://$DOMAIN/health
# {"status":"ok"}

curl -s -X POST https://$DOMAIN/api/auth/register \
  -H 'content-type: application/json' \
  -d '{"email":"alice@example.com","password":"secret123","displayName":"Alice"}'
```

## 8. Demo data (optional)

```bash
docker compose exec api npm run db:seed:prod
# rebuild it from scratch:
docker compose exec api npm run db:seed:prod -- --reset
```

Demo login: `demo@fitnesslog.app` / `password123`.

## 9. Redeploy after a code change

```bash
cd /opt/fitness-log && git pull && docker compose up -d --build
```

The database lives in the named volume `fitness-data` (`/data`), so rebuilds and restarts keep the
data. `docker compose down` also keeps it; only `docker compose down -v` deletes it.

## 10. Point the app at it

`mobile/.env`:

```bash
EXPO_PUBLIC_API_URL=https://<DOMAIN>
```

Restart Expo (`npx expo start`). Then record the URL in [`docs/api.md`](api.md) and the README.

## 11. Troubleshooting

| Symptom | Fix |
| --- | --- |
| `docker compose` not found | `apt-get install -y docker-compose-v2` |
| Image pull timeout | configure the registry mirror (step 3); the `node:20-bookworm-slim` and `caddy:2-alpine` images are the only ones pulled |
| `npm install` slow or fails | set `NPM_REGISTRY=https://registry.npmmirror.com` in `.env` |
| apt-get stalls while building | set `APT_MIRROR=mirrors.aliyun.com` in `.env` |
| `better-sqlite3` prebuild download fails | set `BUILD_FROM_SOURCE=true` in `.env` (image then compiles it) |
| `curl` to 443 times out | firewall/security group still blocks 80/443; check `docker compose ps` shows caddy `0.0.0.0:443->443/tcp` |
| Caddy logs `no such host` / ACME errors | the `DOMAIN` A record does not point at the server yet — fix DNS, then `docker compose restart caddy` |
| `JWT_SECRET` error at boot | `.env` still has the placeholder; run `openssl rand -hex 32` |
| Data resets after redeploy | the `/data` volume is missing — check `docker compose config` for `fitness-data`, then `docker volume ls` |
| API up but login fails from the phone | `EXPO_PUBLIC_API_URL` uses `https://<DOMAIN>`, not `http://<ip>:4000` |

## Notes for the report

- TLS terminates at Caddy; the API only speaks HTTP on the Docker network.
- Only 80/443 are published; port 4000 is not exposed to the internet.
- The container runs as a non-root user and stores the database at `/data/fitness.db`.
