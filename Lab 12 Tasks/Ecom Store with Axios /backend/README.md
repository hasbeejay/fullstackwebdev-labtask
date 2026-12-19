# Lab 10 — E-Commerce API with PostgreSQL + TypeORM

NestJS backend for **hasbeejay's Marketplace**. Lab 9 kept everything in memory;
Lab 10 moves the same data into **PostgreSQL** using **TypeORM** and fills the
database with sample products, reviews, a demo user and a demo order.

The frontend in the parent folder (`ecom.html`, `cart.html`, `checkout.html`,
etc.) talks to this API at `http://localhost:3000/api`.

## What changed in Lab 10

| Before (Lab 9) | After (Lab 10) |
| --- | --- |
| Arrays and `Map` in services | TypeORM repositories backed by PostgreSQL |
| Data lost on restart | Data persists in `ecom_store` database |
| Interfaces only | Entities that create real tables and relations |
| Hard-coded sample arrays | Automatic, idempotent seed service |
| — | pgAdmin-ready schema you can browse and query |

### Database tables

| Table | Purpose |
| --- | --- |
| `products` | 12 catalogue products |
| `reviews` | Product reviews, FK `product_id` → `products.id` |
| `users` | Registered users (demo user included) |
| `cart_items` | Persisted carts, unique on `(user_id, product_id)` |
| `orders` | Checkout header + customer/shipping fields |
| `order_items` | Order lines, FK `order_id` → `orders.id` |

## 1. Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+ running locally
- pgAdmin 4 for the pgAdmin part of the lab (download it from
  [pgadmin.org](https://www.pgadmin.org/download/) if it is not installed)

This repository was prepared against the PostgreSQL installation on this Mac
(`/opt/local/lib/postgresql18` from MacPorts), but the setup script also detects
Homebrew, Postgres.app and any PostgreSQL on `PATH`.

## 2. Create and start the database

From the backend folder:

```sh
cd "Lab 10 Tasks/Ecom Store with Postgrade SQL/backend"
npm run db:setup
```

The helper script:

1. finds your PostgreSQL binaries,
2. initializes a private cluster in `~/.ecom-store-pg/data` if needed,
3. starts PostgreSQL on port `5432`,
4. sets the `postgres` password to `postgres`, and
5. creates the `ecom_store` database.

Useful database commands:

```sh
npm run db:status     # is PostgreSQL accepting connections?
npm run db:start      # start the local cluster
npm run db:stop       # stop the local cluster
npm run db:reset      # drop/recreate the public schema (also delete all rows)
```

If you already have a PostgreSQL server running on port 5432, the script leaves
it alone and only creates the missing database/role settings.

<details>
<summary>Manual setup instead of the script</summary>

Using `psql` (on this MacPorts install the command may be `psql18`; the helper
script finds the full path automatically):

```sh
psql -U postgres -c "ALTER USER postgres WITH PASSWORD 'postgres';"
psql -U postgres -c "CREATE DATABASE ecom_store;"
```

Or using pgAdmin: right-click **Databases → Create → Database**, name it
`ecom_store`, and save.

If your server uses a different user/password/port, edit `.env` (see below).
With Postgres.app the default superuser is usually your macOS username, so set
`DB_USER` to that name and leave `DB_PASSWORD` empty.
</details>

## 3. Configure the connection

The connection is read from `.env`. `.env.example` is committed as a template:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=ecom_store
DB_SYNC=true
DB_LOGGING=false
PORT=3000
```

| Variable | Meaning |
| --- | --- |
| `DB_HOST` | PostgreSQL host (`localhost`) |
| `DB_PORT` | PostgreSQL port (`5432`) |
| `DB_USER` / `DB_PASSWORD` | PostgreSQL role and password |
| `DB_NAME` | Database name (`ecom_store`) |
| `DB_SYNC` | `true` lets TypeORM create/update tables from entities (lab mode) |
| `DB_LOGGING` | `true` prints every SQL query TypeORM runs |
| `PORT` | NestJS API port (`3000`) |

## 4. Run the API

```sh
npm install
npm run start:dev
```

On the first start TypeORM creates the tables (`synchronize: true`) and
`SeedService` inserts the sample data. Later starts skip the insert because the
seeder checks whether the tables already contain rows.

The API is available at:

- `http://localhost:3000/api/products`
- `http://localhost:3000/api/reviews`
- `http://localhost:3000/api/pipeline/info`

Test it quickly:

```sh
curl http://localhost:3000/api/products
curl http://localhost:3000/api/reviews
curl -H "Authorization: Bearer demo-1" http://localhost:3000/api/cart/1
curl -H "Authorization: Bearer demo-1" http://localhost:3000/api/users/1/orders
```

## 5. Browse the data in pgAdmin

1. Start PostgreSQL with `npm run db:setup` (or use your own running server).
2. Open **pgAdmin 4**.
3. Right-click **Servers → Register → Server…**
4. On **General**, name it `Lab 10 Ecom`.
5. On **Connection**, enter:
   - Host: `localhost`
   - Port: `5432`
   - Maintenance database: `postgres`
   - Username: `postgres`
   - Password: `postgres`
6. Save, then expand **Databases → ecom_store → Schemas → public → Tables**.
7. Start the API once so TypeORM can create the tables. Right-click a table and
   choose **View/Edit Data → All Rows**.

Useful queries in **Tools → Query Tool**:

```sql
-- Products
SELECT id, name, category, price, rating, stock FROM products ORDER BY id;

-- Reviews with their product name (uses the FK relation)
SELECT r.id, p.name AS product, r.author, r.rating, r.comment, r.created_at
FROM reviews r
JOIN products p ON p.id = r.product_id
ORDER BY r.created_at DESC;

-- Orders and their line items
SELECT o.id, o.customer_name, o.total, o.status, o.created_at,
       oi.product_id, oi.quantity, oi.unit_price
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
ORDER BY o.id, oi.id;

-- Users (demo user is seeded on first run)
SELECT id, name, email, created_at FROM users ORDER BY id;
```

## 6. Sample data inserted by the seeder

- **12 products** from the original marketplace catalogue
- **6 reviews** linked to their products
- **Demo user:** `demo@marketplace.test` / `password123`
- **Demo order:** 1 × Aurora Wireless Headphones + 2 × Trailblazer Backpack

The frontend demo token (`Authorization: Bearer demo-1` or `x-user-id: 1`) can
be used to test the cart and order endpoints without logging in.

## 7. API endpoints

All responses are wrapped by the global interceptor as
`{ "success": true, "data": ..., "meta": ... }`.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/products?category=Home&search=lamp` | List/filter products |
| `GET` | `/api/products/:id` | Single product |
| `GET` | `/api/reviews?productId=1` | List reviews |
| `POST` | `/api/reviews` | Create a review |
| `POST` | `/api/auth/register` | Register `{ name, email, password }` |
| `POST` | `/api/auth/login` | Login `{ email, password }` |
| `GET` | `/api/cart/:userId` | Cart with product details and total |
| `POST` | `/api/cart/:userId/items` | Add `{ productId, quantity }` |
| `DELETE` | `/api/cart/:userId/items/:productId` | Remove one item |
| `DELETE` | `/api/cart/:userId` | Clear the cart |
| `POST` | `/api/users/:userId/orders` | Place an order (items optional; defaults to cart) |
| `GET` | `/api/users/:userId/orders` | Order history |
| `GET` | `/api/users/:userId/orders/:id` | Single order |
| `GET` | `/api/pipeline/info` | NestJS request pipeline information |

## 8. Reset the sample data

Stop the API, then run:

```sh
npm run db:reset
npm run start:dev
```

`db:reset` drops and recreates the `public` schema, so all tables/rows are
removed. The next API start recreates the tables and reseeds the samples.

## Where the code lives

```text
src/
  app.module.ts                 TypeORM connection + registered entities
  database/
    seed.data.ts                Products, reviews, demo user/order samples
    seed.service.ts             Idempotent seeding on application start
  auth/user.entity.ts           users table
  products/product.entity.ts    products table
  reviews/review.entity.ts      reviews table
  cart/cart-item.entity.ts      cart_items table
  orders/order.entity.ts        orders table
  orders/order-item.entity.ts   order_items table
  common/transformers/          numeric → JSON number transformer
scripts/setup-postgres.sh       Local PostgreSQL helper
```

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `ECONNREFUSED 127.0.0.1:5432` | PostgreSQL is not running: `npm run db:start` |
| `password authentication failed` | Update `DB_USER` / `DB_PASSWORD` in `.env`, then rerun `DB_USER=youruser DB_PASSWORD=yourpass npm run db:setup` |
| `EADDRINUSE :::3000` | Another dev server is using port 3000. Stop it, or set `PORT=3100` in `.env` and change `API_BASE` in `js/store.js` to match |
| `Cannot find module '@nestjs/typeorm'` | Run `npm install` inside the backend folder |
| Tables are missing in pgAdmin | Start the API once with `npm run start:dev`; TypeORM creates them on startup |
| Want to re-run the sample data | Stop the API, run `npm run db:reset`, then start it again |

## Notes

- `synchronize: true` is convenient for a lab. In production use TypeORM
  migrations and set `DB_SYNC=false` so schema changes are reviewed and
  versioned.
- Passwords are stored as plain text to match the classroom demo from previous
  labs. Use `bcrypt`/`argon2` and signed tokens (JWT) in a real application.
- The API keeps the original validation, guards, pipes, interceptor and
  exception filter from Lab 9; only the storage layer was migrated.
