# Lab 13 — Ecom Store with Docker & CI/CD

A complete React single-page storefront for **hasbeejay's Marketplace**, joined
to the existing NestJS + PostgreSQL API in [`backend/`](backend/README.md)
through **Axios**, with a full demo fallback when the API is not running.

Lab 13 packages the store as three containers (storefront, API, PostgreSQL),
runs the browser's API calls through the storefront's Nginx proxy, and adds a
GitHub Actions pipeline that builds, tests, scans, publishes, and deploys the
images.

## Highlights

- **React 19 + Vite 8 + React Router 7** (hash routing, no server rewrites needed).
- **Reusable component library** — product cards, quick view, reviews, cart
  lines, order summary, auth shell, steps, toasts, icons and more.
- **Polished responsive UI** — warm editorial light theme and an inky dark
  theme, self-hosted editorial typography (Manrope + Fraunces), violet/coral
  accents, floating hero collage, animated pipeline strip and refined mobile
  layouts.
- **Real backend integration** — catalogue, reviews, auth, cart sync and order
  placement against the NestJS API, with clear live/demo status indicators.
- **Graceful offline mode** — the store is fully browsable, testable and
  checkout-capable without a backend.
- **Persistent state** — cart, theme, session, saved items, posted reviews and
  the last order survive reloads via `localStorage`.
- **Docker deployment** — multi-stage images for the storefront and API, a
  private PostgreSQL service, health checks and a security-hardened Compose
  stack.
- **CI/CD** — GitHub Actions builds both apps, runs API integration checks,
  scans images and configuration, smoke-tests the containers, publishes
  immutable images to GHCR and deploys them over SSH.

## Docker deployment

```text
browser :8080 ──► frontend (Nginx, non-root :8080) ──/api/──► backend (NestJS, :3000) ──► db (PostgreSQL, :5432)
```

| Image / service | What it contains | Runtime hardening |
| --- | --- | --- |
| `ecom-frontend:local` (`Dockerfile`) | Vite production build served by `nginxinc/nginx-unprivileged` | Non-root UID 101, read-only filesystem, dropped capabilities, no host-published API or DB ports |
| `ecom-backend:local` (`backend/Dockerfile`) | NestJS compiled to `dist/`, production-only `node_modules` | `node` user, read-only filesystem, dropped capabilities, graceful shutdown, `/api/health` checks PostgreSQL |
| `db` (`postgres:17.12-alpine`) | PostgreSQL with a named data volume | Only attached to an internal Docker network |

The frontend is built with `VITE_API_BASE_URL=/api`, so the browser always
uses the same origin and Nginx proxies `/api/*` to `backend:3000`. The CSP in
`nginx/default.conf` therefore only allows same-origin connections.

### Run the stack locally

```sh
cd "Ecom Store Docker and CI:CD"
cp .env.example .env                 # then replace POSTGRES_PASSWORD
openssl rand -hex 24                 # optional: generate a suitable password
docker compose up -d --build --wait
docker compose ps
npm run smoke
```

Open <http://localhost:8080>. Useful endpoints:

| URL | Purpose |
| --- | --- |
| `http://localhost:8080/` | Storefront (hash-routed React app) |
| `http://localhost:8080/cart.html` | Legacy redirect stub to `/#/cart` |
| `http://localhost:8080/healthz` | Nginx container health |
| `http://localhost:8080/api/health` | API and database readiness |
| `http://localhost:8080/api/products` | Catalogue through the Nginx proxy |

`npm run smoke` runs `scripts/smoke-test.mjs` against
`http://localhost:8080`; override with `WEB_URL` / `API_URL` if needed. It
checks the HTML and security headers, fingerprinted asset caching, legacy
redirects, health, seeded catalogue and reviews, and demo login.

Other commands:

```sh
docker compose logs -f backend    # follow API logs
docker compose down               # stop the stack, keep database data
docker compose down -v            # stop and delete the database volume
```

`APP_PORT` in `.env` changes the host port (default `8080`). To put the stack
behind a TLS reverse proxy, bind it to loopback with e.g.
`APP_PORT=127.0.0.1:8080`. `FRONTEND_IMAGE` and `BACKEND_IMAGE` in `.env` can
point Compose at prebuilt registry tags; leave them unset to build locally.

> `DB_SYNC=true` lets TypeORM create the lab schema on first boot. For a
> long-lived production database, switch to migrations and set `DB_SYNC=false`.

## CI/CD pipeline

The workflow lives at the Git repository root in
[`../../.github/workflows/ci-cd.yml`](../../.github/workflows/ci-cd.yml) because
this folder is nested inside the repository.

```text
pull_request / push main / manual
        │
        ▼
[frontend build]     [backend integration: PostgreSQL service + live API]
        └──────────┬──────────┘
                   ▼
[build images] → [Trivy: images + Docker/Compose config] → [Compose smoke test]
                   │
                   ├─ pushes to main only → push :sha-<commit> and :latest to GHCR
                   ▼
[deploy production: main only, DEPLOY_ENABLED=true, production environment]
  SSH → upload compose.yaml + .env → pull images → compose up --wait → smoke test
```

| Stage | What it does | Gate |
| --- | --- | --- |
| `frontend` | `npm ci`, production Vite build, verifies JS/CSS bundles and all legacy redirect pages in `dist/` | Fails on build or missing artifact |
| `backend` | Starts PostgreSQL 17, builds NestJS, boots `dist/main.js`, checks health, seeded products/reviews and demo login | Fails if the API or database is unhealthy |
| `images` | Builds both Docker images, runs Trivy against each image and the Docker/Compose config, starts the real Compose stack on port `18080`, runs the smoke test | Fails on HIGH/CRITICAL fixable vulnerabilities, unhealthy containers or a failed smoke check |
| Publish | Only on `main`: logs in to GHCR with `GITHUB_TOKEN` and pushes both images | Runs after all checks above pass |
| `deploy` | On `main` and when `DEPLOY_ENABLED=true`: uploads `compose.yaml` and a rendered `.env` to the server, pulls the immutable SHA tags, runs `docker compose up -d --wait`, then smoke-tests the public URL | Fails if health or smoke checks fail |

Pull requests run every check but never push images or deploy. The workflow also
supports manual runs (`workflow_dispatch`); pushes only happen from `main`.
Images are named `ghcr.io/<lowercase-owner>/ecom-store-frontend` and
`ghcr.io/<lowercase-owner>/ecom-store-backend`, tagged `sha-<full-commit>` and
`latest`.

### One-time GitHub and server setup

1. Create a Linux deployment host with Docker Engine, the Docker Compose v2
   plugin, and SSH access for a deploy user (that user must be able to run
   `docker compose`).
2. Add the public half of a dedicated deploy key to the server, then add these
   **repository secrets** (Settings → Secrets and variables → Actions):

   | Secret | Required | Description |
   | --- | --- | --- |
   | `DEPLOY_HOST` | yes | Server hostname or IP |
   | `DEPLOY_USER` | yes | SSH user that can run Docker |
   | `DEPLOY_SSH_KEY` | yes | Private key for that user |
   | `POSTGRES_PASSWORD` | yes | Database password, using only `A-Z a-z 0-9 . _ ~ @ % + -` |
   | `DEPLOY_KNOWN_HOSTS` | recommended | Output of `ssh-keyscan -p 22 -H your-server`; if omitted, the workflow uses trust-on-first-use |
   | `DEPLOY_PORT` | no | SSH port, default `22` |

3. Add these **repository variables** (same settings page):

   | Variable | Required | Description |
   | --- | --- | --- |
   | `DEPLOY_ENABLED` | yes | Set to `true` to enable the deploy job; otherwise it is skipped |
   | `APP_URL` | yes for deploy | Public URL smoke-tested after deployment, e.g. `https://shop.example.com` |
   | `DEPLOY_PATH` | no | Directory on the server, default `/opt/ecom-store` |
   | `APP_PORT` | no | Host port mapping for Nginx, default `80` (or e.g. `127.0.0.1:8080` behind a TLS proxy) |
   | `POSTGRES_DB` | no | Database name, default `ecom_store` |
   | `POSTGRES_USER` | no | Database user, default `ecom` |

4. Create a `production` environment under Settings → Environments. Add
   required reviewers there if deployments need manual approval. The workflow
   exposes `APP_URL` as the environment link.
5. Push to `main`, or run **E-Commerce CI/CD → Run workflow**, and confirm the
   `deploy` job passes its final smoke test. The first run creates the GHCR
   packages; no package pre-creation is needed.

The deploy host stores only `compose.yaml` and a mode-`600` `.env` in
`DEPLOY_PATH`; the database lives in the `ecom-store_db_data` Docker volume and
survives redeployments. The workflow logs out of GHCR after pulling. For TLS,
terminate HTTPS at a reverse proxy on the host and forward to `APP_PORT`.

### Roll back

Each release is kept in GHCR under its immutable `sha-<commit>` tag. On the
server, set `FRONTEND_IMAGE` and `BACKEND_IMAGE` in `${DEPLOY_PATH}/.env` to
the previous release tags, then run:

```sh
docker compose pull && docker compose up -d --no-build --remove-orphans --wait
docker compose ps
```

Database migrations are not automated, so roll back the schema separately if a
release changed it.

## Local development (without Docker)

From this folder:

```sh
npm install
npm run dev
```

Open the printed URL (defaults to <http://localhost:5173>). The store works
immediately in **Demo mode** without the backend running.

Other frontend scripts:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server on port 5173 |
| `npm run build` | Build into `dist/` and copy the legacy redirect pages |
| `npm run preview` | Preview the production build on port 4173 |
| `npm run smoke` | Run the end-to-end smoke check against the running Docker stack |

> The build uses `base: './'`, so `dist/` can be served from any subfolder.

## Optional: connect the NestJS + PostgreSQL API

The API lives in [`backend/`](backend/README.md) and serves
`http://localhost:3000/api`. To run the full stack:

```sh
# 1. Backend (new terminal)
cd backend
npm install
npm run db:setup      # creates the local PostgreSQL database if needed
npm run start:dev     # NestJS API on http://localhost:3000

# 2. Frontend (new terminal, from this folder)
npm run dev
```

The frontend loads the catalogue and reviews from the API on startup. If the
API is reachable, the hero/pipeline strip reads **“NestJS pipeline is live”**,
the footer shows **“NestJS API connected”**, cart changes are pushed to the
API, new reviews are stored in PostgreSQL, and placed orders are persisted in
`orders` / `order_items` and marked **“Synced with NestJS + PostgreSQL”** on the
confirmation page.

### Connecting a backend on another URL or port

- Override the API base for the frontend:

  ```sh
  VITE_API_BASE_URL=http://localhost:3100/api npm run dev
  ```

- Backend connection settings live in `backend/.env` (see
  [`backend/.env.example`](backend/.env.example)). `DB_PORT=5432` is the
  default; if another PostgreSQL server already occupies port 5432, point
  `DB_PORT` at a free port (or your own server) and update `PORT` if port 3000
  is taken. Change `VITE_API_BASE_URL` to match if you move the API port.

- Demo credentials matching the seeded backend user:

  | Field | Value |
  | --- | --- |
  | Email | `demo@marketplace.test` |
  | Password | `password123` |

  The login page has a **“Fill demo login”** button. Registering a new account
  creates a user in PostgreSQL when the API is online.

### Offline / demo fallback

If the API cannot be reached (not started, wrong URL, or request times out
after 4 seconds):

- The 12 seeded products and sample reviews are used instead of API data.
- Login accepts any valid email/password of 8+ characters and creates a local
  demo session; signup works locally too.
- Reviews, cart changes and orders are stored in `localStorage`; the
  confirmation page labels the order **“Demo confirmation”**.
- Status indicators show **“Demo mode — API is offline”** and
  **“Demo mode · API offline”**.
- Validation and API errors from a *running* backend (for example a wrong
  password `401`) are shown to the user rather than silently ignored.

## Routes

The app uses `HashRouter`, so every page is reachable from a static host and
the legacy `.html` URLs redirect to the matching hash route.

| Route | Page | Notes |
| --- | --- | --- |
| `/` | `HomePage` | Hero, pipeline status, product catalogue, trust strip, reviews |
| `/cart` | `CartPage` | Line items, quantity steppers, free-shipping meter, order summary |
| `/checkout` | `CheckoutPage` | Delivery details, payment method, validation, place order |
| `/login` | `LoginPage` | Email/password login with demo credentials helper |
| `/signup` | `SignupPage` | Create account with inline validation and password confirmation |
| `/success` | `SuccessPage` | Order confirmation, timeline and summary (falls back gracefully without an order) |
| `*` | `NotFoundPage` | Friendly 404 with a route back to the shop |

Legacy entry points (`ecom.html`, `cart.html`, `checkout.html`, `login.html`,
`signup.html`, `success.html`) are now lightweight redirect stubs to the
corresponding routes above. The Vite dev server serves them from the project
root, and `npm run build` copies them into `dist/` so old URLs keep resolving
in previews and container deployments.

## Project structure

```text
index.html                 Vite entry document
vite.config.js             React plugin, relative base, dev/preview ports
src/
  main.jsx                 Mounts <App /> inside <StoreProvider />
  App.jsx                  HashRouter route table
  api/
    client.js              Shared Axios instance, envelope unwrapping, auth headers, error flags
  components/
    Layout.jsx             Shared shell: Navbar + <Outlet /> + Footer + Toast + ScrollToTop
    Navbar.jsx             Sticky navigation, section links, cart badge, theme toggle, account menu
    Footer.jsx             Link columns, trust badges and live/demo API status
    Hero.jsx               Editorial hero with animated product collage and live stats
    PipelineStatus.jsx     Request-lifecycle strip + "Live API / Demo mode" status, TrustStrip
    ProductSection.jsx     Search, category filters, sorting, count and grid
    ProductCard.jsx        Catalogue card: badge, rating, price, add-to-bag, save, quick view
    ProductQuickView.jsx   Modal with product details, quantity stepper and add-to-bag
    ReviewsSection.jsx     Rating summary, review grid with show-more toggle, and review form
    ReviewCard.jsx         Individual review with stars and verified badge
    ReviewForm.jsx         Product picker, star input, comment and submit
    Stars.jsx              Accessible star rating display
    CartItem.jsx           Cart row with quantity controls and remove action
    OrderSummary.jsx       Reusable subtotal/shipping/tax/total panel
    QuantityStepper.jsx    Accessible minus/plus quantity control
    Steps.jsx              Cart → Details → Confirmation progress indicator
    AuthShell.jsx          Two-column auth layout with marketing panel
    Toast.jsx              Auto-dismissing notification toast
    ScrollToTop.jsx        Resets scroll on route change
    Icons.jsx              Inline SVG icon set
  context/
    StoreContext.jsx       Central state, persistence and API/local fallback logic
  data/
    seed.js                Fallback products, reviews, gradients and default cart
  hooks/
    useSectionNav.js       Navigate home and smooth-scroll to #products / #reviews
  pages/
    HomePage.jsx           Composes the home sections and handles post-login scroll targets
    CartPage.jsx           Bag page
    CheckoutPage.jsx       Checkout form and order placement
    LoginPage.jsx          Login page
    SignupPage.jsx         Registration page
    SuccessPage.jsx        Order confirmation page
    NotFoundPage.jsx       404 page
  styles/
    index.css              Imports every stylesheet
    tokens.css             Design tokens, resets, typography, shared utilities, theme variables
    header-footer.css      Announcement bar, navbar, mobile nav, footer
    hero-pipeline.css      Hero, collage, pipeline strip, trust strip
    products.css           Catalogue toolbar, cards, quick view triggers
    modal.css              Quick view modal
    reviews.css            Reviews section, cards, form
    pages.css              Cart, auth, 404, success page
    checkout.css           Checkout layout, form fields, payment options
  utils/
    order.js               Totals math, formatting, storage helpers
backend/                   NestJS + TypeORM + PostgreSQL API
  Dockerfile               Multi-stage production API image
scripts/
  copy-legacy-pages.mjs    Copies legacy redirect stubs into dist/
  smoke-test.mjs           End-to-end storefront + API smoke checks
nginx/default.conf         SPA serving, security headers, /api reverse proxy
Dockerfile                 Multi-stage storefront image
compose.yaml               Storefront + API + PostgreSQL stack
.env.example               Compose environment template
```

## State and persistence

All shared state lives in `StoreContext` and is exposed through `useStore()`:

- **Catalogue** — `products`, `reviews`, `apiOnline`, `apiChecked`.
- **Bag** — `cart`, `cartLines`, `cartCount`, `totals`; actions
  `addToCart`, `updateQuantity`, `removeFromCart`, `clearCart`.
- **Account** — `user`; actions `login`, `signup`, `logout`.
- **Shopping extras** — `favorites` / `toggleFavorite`, `lastOrder`,
  `placeOrder`, `submitReview`.
- **UI** — `theme` / `toggleTheme`, `toast` / `notify` / `dismissToast`.

Stored values use versioned `localStorage` keys:

| Key | Contents |
| --- | --- |
| `ecom-theme` | `light` or `dark`; defaults to the system colour scheme |
| `ecom-cart-v2` | Cart entries `[{ productId, quantity }]` (starts with 3 sample items) |
| `ecom-user-v2` | Demo session `{ id, name, email, token }` |
| `ecom-reviews-v2` | Reviews submitted from this browser |
| `ecom-last-order-v2` | Most recent order for the confirmation page |
| `ecom-favorites-v1` | Saved product ids |

### Cart and order rules

- Free shipping on subtotal **$150+**; otherwise a flat **$12**.
- Sales tax is **8%** of the subtotal (rounded to cents).
- Quantity is clamped to available stock (both in the bag and quick view).
- Order payloads sent to the API contain only DTO-allowed fields:
  `customer { name, email, address, city, zip }`, `paymentMethod`
  (`card` or `cash-on-delivery`), and `items [{ productId, quantity }]`.
  Phone and card fields are validated in the UI for realism and are **not**
  sent to or stored by the API.

## API integration

`src/api/client.js` creates a shared **Axios** instance (`axios.create`) for
`http://localhost:3000/api` (or `VITE_API_BASE_URL`) and wraps it in
`apiRequest(path, options)`. It:

1. unwraps the NestJS `{ success, data, meta }` response envelope,
2. sends `Authorization: Bearer demo-<id>` and `x-user-id` headers so demo
   sessions work without a real JWT,
3. applies a 4-second Axios timeout,
4. tags failures as `isNetworkError` (no response / timeout — fall back to demo
   data) or `isApiError` (response received — show the backend's message).

Endpoints used by the storefront:

| Method | Endpoint | Used for |
| --- | --- | --- |
| `GET` | `/products` | Catalogue on startup |
| `GET` | `/reviews` | Review list on startup |
| `POST` | `/reviews` | Submitting a new review |
| `POST` | `/auth/login` | Logging in |
| `POST` | `/auth/register` | Creating an account |
| `POST` | `/cart/:userId/items` | Syncing an added item |
| `DELETE` | `/cart/:userId/items/:productId` | Syncing a removed item |
| `DELETE` | `/cart/:userId` | Clearing the cart after checkout |
| `POST` | `/users/:userId/orders` | Placing an order |

See [`backend/README.md`](backend/README.md) for database setup, the full
endpoint reference, seeded sample data and pgAdmin queries.

## Design system

- **Tokens:** `src/styles/tokens.css` defines colours, radii, shadows,
  spacing and motion variables for both themes under `:root` /
  `[data-theme="dark"]`.
- **Palette:** warm paper background with violet (`#5b4bff`) primary and coral
  (`#ff7a59`) accent in light mode; inky near-black surfaces with the same
  accents in dark mode.
- **Typography:** `Manrope` for UI text and `Fraunces` (including italics) for
  display headings, self-hosted via `@fontsource-variable` (no external font
  requests).
- **Product art:** emoji marks over per-product CSS gradients from
  `src/data/seed.js`, so the storefront needs no external image assets.
- **Motion:** gentle floating collage cards, hover lifts, modal transitions
  and a respects-`prefers-reduced-motion` fallback.
- **Accessibility:** semantic landmarks, labelled form fields, `aria-pressed`
  filters, keyboard-dismissable quick view, focus-visible rings and live
  status/toast messaging.

## What changed in Lab 12

- Replaced the browser `fetch` wrapper with **Axios** (`axios.create` instance,
  request config, timeout and Axios error handling) so every catalogue, review,
  auth, cart and order call from the React frontend goes through Axios to the
  NestJS + PostgreSQL backend.
- Kept the typed/enveloped API contract, demo fallback and all existing
  components unchanged.
- Updated docs and package metadata for Lab 12.

## Earlier changes from Lab 11

- Replaced the separate `ecom.html`, `cart.html`, `checkout.html`, `login.html`,
  `signup.html` and `success.html` pages with one React SPA and shared layout.
- Removed the old `css/` and `js/store.js` assets; styling now lives in
  component-oriented stylesheets under `src/styles/`, and logic in React
  components/context.
- Added search, category filters, sorting, quick view, wishlist/saved items,
  reviews with submission form, toasts, free-shipping progress, demo-login
  helper and live/demo API indicators.
- Added production build support via Vite and kept `backend/` unchanged as
  the API layer.
