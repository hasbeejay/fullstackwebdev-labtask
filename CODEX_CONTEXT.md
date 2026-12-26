# Codex Handoff Context — Lab 13 Docker + CI/CD

Last updated: 2026-12-26
Repository: `https://github.com/hasbeejay/fullstackwebdev-labtask`
Branch: `main`
Working tree: clean

## Goal

Deploy the Lab 13 full-stack e-commerce app (React/Vite storefront + NestJS/PostgreSQL API) as Docker images with a proper CI/CD pipeline, and host the frontend on GitHub Pages.

## Project location

- Repo root: `/Users/hasbeejay/Desktop/fullstackwebdev-labtask`
- App folder: `Lab 13 Tasks/Ecom Store Docker and CI:CD`
- Backend folder: `Lab 13 Tasks/Ecom Store Docker and CI:CD/backend`
- Workflow: `.github/workflows/ci-cd.yml` (repo root)
- App README: `Lab 13 Tasks/Ecom Store Docker and CI:CD/README.md`

Important: the app folder name contains a colon (`CI:CD`). This breaks `node_modules/.bin` lookup through `PATH` because `:` is the PATH delimiter. npm scripts were updated to call binaries via Node directly. Do not revert those changes:

- Frontend `package.json`: uses `node ./node_modules/vite/bin/vite.js ...`
- Backend `package.json`: uses `node ./node_modules/@nestjs/cli/bin/nest.js ...`

## Architecture

- Frontend: React 19 + Vite 8, built with `VITE_API_BASE_URL=/api`.
- Frontend container: Nginx unprivileged on port 8080, serves SPA and proxies `/api/` to `backend:3000`.
- Backend: NestJS + TypeORM on port 3000, `/api/health` checks PostgreSQL.
- DB: PostgreSQL 17.12 Alpine, private internal network, named volume `db_data`.
- Compose file: `Lab 13 Tasks/Ecom Store Docker and CI:CD/compose.yaml`.
- Dockerfiles: frontend `Dockerfile`, backend `backend/Dockerfile` (multi-stage).
- Smoke test: `scripts/smoke-test.mjs` (`npm run smoke`).

## Completed in this session

### 1. Fixed workflow discovery

The workflow was originally at `Lab 13 Tasks/.github/workflows/ci-cd.yml`, which GitHub Actions ignores. It was moved to `.github/workflows/ci-cd.yml` and all paths were prefixed with `Lab 13 Tasks/`.

Commit: `9ee4442` — `Move CI/CD workflow to repo root and fix Lab 13 paths`

### 2. Fixed `${PATH}` issue caused by `CI:CD` folder name

Commit: `011c2f7` — `Fix npm script bin lookup for colon-containing project path`

### 3. Verified the pipeline passes

Workflow: `E-Commerce CI/CD` (workflow id `469387121`)
Successful run: `51978989650`
Run URL: `https://github.com/hasbeejay/fullstackwebdev-labtask/actions/runs/51978989650`

All completed jobs passed:

- `Frontend build` — `npm ci`, production Vite build, bundle/page verification
- `Backend integration` — PostgreSQL 17 service, NestJS build, live API checks (health, products, reviews, demo login)
- `Build, scan, and publish images` — Docker builds, Trivy image + config scans, Compose smoke test (8 checks), GHCR push

`Deploy production` was skipped.

### 4. Images published to GHCR

- `ghcr.io/hasbeejay/ecom-store-frontend:latest`
- `ghcr.io/hasbeejay/ecom-store-frontend:sha-011c2f7bc77ac8429784b29504a4236b7e71f093`
- `ghcr.io/hasbeejay/ecom-store-backend:latest`
- `ghcr.io/hasbeejay/ecom-store-backend:sha-011c2f7bc77ac8429784b29504a4236b7e71f093`

Published image digests from the run:

- Frontend: `sha256:5f3eec36a542b9990400607301920371d0fe0a3e7d31b184358429ad92775af9`
- Backend: `sha256:e75a84fc0aa4a4218a0223179d3954769b2eb6d76c61c348222e6457a5c5ee96`

Note: the local GitHub credential available in `osxkeychain` has scopes `read:user, repo, user:email, workflow`; it does not have `read:packages`, so the packages API returns 403. Do not print or commit credentials.

### 5. GitHub Pages

The static Lab 13 frontend is already served from the committed `dist/` folder:

`https://hasbeejay.github.io/fullstackwebdev-labtask/Lab%2013%20Tasks/Ecom%20Store%20Docker%20and%20CI%3ACD/dist/index.html`

The root lab index (`script.js`) links to that URL. The Pages build is static, not produced by the CI/CD workflow, and the app runs in demo/offline mode because it tries `http://localhost:3000/api` when no backend URL is baked in.

GitHub Pages cannot host the NestJS backend, PostgreSQL, or Docker containers.

## Remaining work for Codex

### Priority 1 — Complete production deployment

The `deploy` job in `.github/workflows/ci-cd.yml` is fully implemented but requires repository configuration that does not exist yet:

Repository secrets (currently none):

- `DEPLOY_HOST` — SSH hostname/IP of a Docker host
- `DEPLOY_USER` — SSH user that can run Docker Compose
- `DEPLOY_SSH_KEY` — private deploy key
- `POSTGRES_PASSWORD` — allowed characters: `A-Z a-z 0-9 . _ ~ @ % + -`
- Optional: `DEPLOY_KNOWN_HOSTS`, `DEPLOY_PORT`

Repository variables (currently none):

- `DEPLOY_ENABLED=true`
- `APP_URL` — public URL to smoke test after deployment
- Optional: `DEPLOY_PATH` (default `/opt/ecom-store`), `APP_PORT` (default `80`), `POSTGRES_DB`, `POSTGRES_USER`

Also create a `production` environment if manual approval is desired.

Deploy job behavior:

1. Renders `.env` and uploads `compose.yaml` to the host over SSH.
2. Logs in to GHCR on the host and pulls immutable `sha-<commit>` images.
3. Runs `docker compose up -d --no-build --remove-orphans --wait`.
4. Smoke-tests `APP_URL`.

If no server is available, an alternative is to adapt the workflow to deploy to a container-friendly platform (Render, Fly.io, Railway, a VPS, etc.). That requires choosing a provider and adding its credentials.

### Priority 2 — Optional: real Pages deployment

Currently Pages serves the tracked `dist/` in the repo. If desired, add a separate Pages workflow that builds the storefront and publishes it, without breaking the root lab portfolio site. Set `VITE_API_BASE_URL` to a public backend URL if the Pages frontend should use the live API instead of demo mode.

### Known repo hygiene issues (optional)

- `Lab 13 Tasks/Ecom Store Docker and CI:CD/node_modules` has ~1,043 tracked files from an older commit even though `.gitignore` ignores it. Consider removing from git tracking (`git rm -r --cached ...`) while keeping the local folder.
- `Lab 13 Tasks/Ecom Store Docker and CI:CD/dist` is tracked and is what GitHub Pages serves. Do not untrack it unless a Pages build workflow is added first.
- The local `Lab 13 Tasks/Ecom Store Docker and CI:CD/.env` and `backend/.env` exist but are ignored; never commit them.

## Useful commands

```sh
# Run pipeline manually (git CLI; no gh CLI installed locally)
# Push to main or use the Actions UI.

# Local dev build
cd "Lab 13 Tasks/Ecom Store Docker and CI:CD"
npm ci
VITE_API_BASE_URL=/api npm run build

# Local Docker stack
docker compose up -d --build --wait
npm run smoke
docker compose down

# Check latest workflow runs (public API)
curl -sS "https://api.github.com/repos/hasbeejay/fullstackwebdev-labtask/actions/runs?per_page=5"
```

## Git history in this session

```text
011c2f7 Fix npm script bin lookup for colon-containing project path
9ee4442 Move CI/CD workflow to repo root and fix Lab 13 paths
1083834 Update .DS_Store metadata   (previous tip)
```
