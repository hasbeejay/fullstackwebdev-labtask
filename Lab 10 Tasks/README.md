# Lab 10 — E-Commerce Store with PostgreSQL & TypeORM

**Course:** Full Stack Web Development  
**Student:** Haseeb Jalil — 241908 — BSCS V-A  
**Instructor:** Hafiz Obaid Ullah  
**University:** Air University, Islamabad

This lab takes the NestJS e-commerce storefront from Lab 9 and moves its data
out of memory and into **PostgreSQL** using **TypeORM**. The database schema is
created from TypeORM entities, and a seed service fills the tables with sample
products, reviews, a demo user and a demo order. The data can be inspected and
queried with **pgAdmin 4**.

---

## What is included

| Folder / file | Description |
| --- | --- |
| `Ecom Store with Postgrade SQL/` | Storefront pages (HTML, Bootstrap, Tailwind, JavaScript) |
| `Ecom Store with Postgrade SQL/backend/` | NestJS + TypeORM REST API |
| `Ecom Store with Postgrade SQL/backend/README.md` | Detailed backend, database and pgAdmin guide |
| `Ecom Store with Postgrade SQL/backend/scripts/setup-postgres.sh` | One-command local PostgreSQL setup |

---

## Technologies used

- **NestJS 10** — controllers, services, guards, pipes, interceptors, filters
- **TypeScript**
- **PostgreSQL 18**
- **TypeORM 0.3** — entities, relations, repositories
- **pg** — PostgreSQL driver
- **pgAdmin 4** — database inspection and SQL queries
- **Bootstrap 5 / Tailwind CSS** — storefront UI

---

## Database design

TypeORM creates these tables automatically on the first API start:

| Table | Description |
| --- | --- |
| `products` | Product catalogue |
| `reviews` | Reviews linked to products (`product_id` foreign key) |
| `users` | Registered users, including the demo account |
| `cart_items` | Persisted carts, unique on `(user_id, product_id)` |
| `orders` | Checkout/customer details |
| `order_items` | Order lines linked to orders (`order_id` foreign key) |

Sample data inserted by the seeder:

- 12 products
- 6 product reviews
- 1 demo user — `demo@marketplace.test` / `password123`
- 1 demo order with 2 order lines

---

## Setup and run

```sh
cd "Lab 10 Tasks/Ecom Store with Postgrade SQL/backend"

# 1. Install dependencies
npm install

# 2. Initialize/start PostgreSQL and create the database
npm run db:setup

# 3. Start the NestJS API
npm run start:dev
```

The API runs at:

```text
http://localhost:3000/api
```

The API reads its connection settings from `.env`:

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

Useful database commands:

```sh
npm run db:status   # check PostgreSQL
npm run db:start    # start the local cluster
npm run db:stop     # stop the local cluster
npm run db:reset    # drop the schema and delete all data
```

> If port `3000` is already used by another project, stop that dev server or
> change `PORT` in `.env` and update `API_BASE` in `js/store.js`.

---

## Open the storefront

Open:

```text
Ecom Store with Postgrade SQL/ecom.html
```

Or use a simple static server:

```sh
cd "Lab 10 Tasks/Ecom Store with Postgrade SQL"
python3 -m http.server 8000
```

Then visit `http://localhost:8000/ecom.html`.

---

## View the data in pgAdmin

1. Start PostgreSQL with `npm run db:setup`.
2. Open **pgAdmin 4**.
3. Right-click **Servers → Register → Server…**
4. **General:** name it `Lab 10 Ecom`.
5. **Connection:**
   - Host: `localhost`
   - Port: `5432`
   - Maintenance database: `postgres`
   - Username: `postgres`
   - Password: `postgres`
6. Expand **Databases → ecom_store → Schemas → public → Tables**.
7. Right-click a table → **View/Edit Data → All Rows**.

Example queries (pgAdmin **Tools → Query Tool**):

```sql
-- Products
SELECT id, name, category, price, rating, stock
FROM products
ORDER BY id;

-- Reviews with product names
SELECT r.id, p.name AS product, r.author, r.rating, r.comment, r.created_at
FROM reviews r
JOIN products p ON p.id = r.product_id
ORDER BY r.created_at DESC;

-- Orders with their line items
SELECT o.id, o.customer_name, o.total, o.status, o.created_at,
       oi.product_id, oi.quantity, oi.unit_price
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
ORDER BY o.id, oi.id;

-- Users
SELECT id, name, email, created_at
FROM users
ORDER BY id;
```

---

## API endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/products` | List products |
| `GET` | `/api/products?category=Home&search=lamp` | Filter products |
| `GET` | `/api/products/:id` | Single product |
| `GET` | `/api/reviews` | List reviews |
| `GET` | `/api/reviews?productId=1` | Reviews for one product |
| `POST` | `/api/reviews` | Create a review |
| `POST` | `/api/auth/register` | Register a user |
| `POST` | `/api/auth/login` | Log in |
| `GET` | `/api/cart/:userId` | Get a cart |
| `POST` | `/api/cart/:userId/items` | Add a cart item |
| `DELETE` | `/api/cart/:userId/items/:productId` | Remove a cart item |
| `DELETE` | `/api/cart/:userId` | Clear a cart |
| `POST` | `/api/users/:userId/orders` | Place an order |
| `GET` | `/api/users/:userId/orders` | Order history |
| `GET` | `/api/users/:userId/orders/:id` | Single order |
| `GET` | `/api/pipeline/info` | NestJS pipeline information |

Authenticated requests can use the demo token from the storefront:

```http
Authorization: Bearer demo-1
```

Example:

```sh
curl http://localhost:3000/api/products
curl -H "Authorization: Bearer demo-1" http://localhost:3000/api/users/1/orders
```

---

## Result

After completing this lab:

- The NestJS backend persists all data in PostgreSQL instead of memory.
- Products, reviews, carts, users and orders survive API restarts.
- Tables and relations are visible in pgAdmin 4.
- The database is populated with realistic sample data automatically.
- The storefront still uses the same API endpoints and works with the new
  database-backed backend.

For implementation details, troubleshooting and the complete setup guide, see
[`Ecom Store with Postgrade SQL/backend/README.md`](Ecom%20Store%20with%20Postgrade%20SQL/backend/README.md).
