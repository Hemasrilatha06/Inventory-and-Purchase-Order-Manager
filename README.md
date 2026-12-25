# Inventory & Purchase Order Manager

A full-stack inventory application for maintaining products and suppliers, preparing purchase orders, receiving stock, and reviewing stock movement history. The mobile and web client is built with Expo and React Native; the REST API uses Spring Boot, Spring Data JPA, and PostgreSQL.

## Objectives and features

- Maintain products with SKU, price, category, stock levels, and archive state.
- Maintain suppliers and archive suppliers that should no longer be selected.
- Create purchase orders with multiple product lines and calculated totals.
- Submit orders and track `DRAFT`, `SUBMITTED`, `PARTIALLY_RECEIVED`, and `COMPLETED` states.
- Receive part or all of an order while updating product stock and recording stock movements transactionally.
- Inspect stock movement history for a product.

## Technology stack

| Area | Technology |
|---|---|
| Client | React Native, Expo, React Navigation |
| API | Java 17, Spring Boot 3.3, Spring MVC, Spring Data JPA, Jakarta Validation |
| Database | PostgreSQL |
| Build tools | npm, Maven |

## Architecture

```mermaid
flowchart LR
  U[Expo app: Android, iOS, or web] -->|JSON over HTTP| C[Spring REST controllers]
  C --> S[Services and validation]
  S --> R[Spring Data repositories]
  R --> DB[(PostgreSQL)]
  S -->|receipt transaction| DB
```

The React Native client calls the API through `frontend/src/services/api.js`. Controllers validate request DTOs, services apply business rules, repositories persist entities, and response DTOs keep JPA entities out of the API response.

## Database schema

Hibernate maps Java camelCase properties to snake_case PostgreSQL columns. `spring.jpa.hibernate.ddl-auto=update` currently creates or updates these tables at startup; this repository does not yet include a versioned Flyway or Liquibase migration.

| Table | Columns and constraints |
|---|---|
| `products` | `id` BIGINT PK; `product_name` VARCHAR NOT NULL; `sku` VARCHAR NOT NULL UNIQUE; `description` TEXT; `category` VARCHAR; `unit_price` NUMERIC(10,2) NOT NULL; `current_stock` INTEGER NOT NULL; `minimum_stock_level` INTEGER NOT NULL; `created_at`, `updated_at` TIMESTAMP NOT NULL; `archived` BOOLEAN NOT NULL. |
| `suppliers` | `id` BIGINT PK; `supplier_name` VARCHAR NOT NULL; `contact_person` VARCHAR; `email` VARCHAR NOT NULL UNIQUE; `phone` VARCHAR; `address` TEXT; `created_at`, `updated_at` TIMESTAMP NOT NULL; `archived` BOOLEAN NOT NULL. |
| `purchase_orders` | `id` BIGINT PK; `supplier_id` BIGINT NOT NULL FK to `suppliers.id`; `order_date` DATE NOT NULL; `status` VARCHAR NOT NULL; `total_amount` NUMERIC(12,2) NOT NULL; `created_at`, `updated_at` TIMESTAMP NOT NULL. |
| `purchase_order_items` | `id` BIGINT PK; `purchase_order_id` BIGINT NOT NULL FK to `purchase_orders.id`; `product_id` BIGINT NOT NULL FK to `products.id`; `ordered_quantity`, `received_quantity` INTEGER NOT NULL; `unit_price` NUMERIC(10,2) NOT NULL. |
| `stock_movements` | `id` BIGINT PK; `product_id` BIGINT NOT NULL FK to `products.id`; `movement_type` VARCHAR NOT NULL; `quantity`, `stock_before`, `stock_after` INTEGER NOT NULL; `reference` VARCHAR; `created_at` TIMESTAMP NOT NULL. |

Relationships:

- One supplier can have many purchase orders. Each order has one supplier.
- One purchase order owns many order items. Deleting an order through JPA cascades to its items.
- Each order item refers to one product; a product may appear on many order items.
- Each stock movement refers to one product; a product may have many movements.
- Purchase order statuses are `DRAFT`, `SUBMITTED`, `PARTIALLY_RECEIVED`, and `COMPLETED`.
- Stock movement types are `PURCHASE_RECEIPT`, `SOLD`, `DAMAGED`, and `ADJUSTMENT`. The current receiving workflow creates `PURCHASE_RECEIPT` rows.

```mermaid
erDiagram
  SUPPLIER ||--o{ PURCHASE_ORDER : supplies
  PURCHASE_ORDER ||--o{ PURCHASE_ORDER_ITEM : contains
  PRODUCT ||--o{ PURCHASE_ORDER_ITEM : ordered_as
  PRODUCT ||--o{ STOCK_MOVEMENT : records
  SUPPLIER {
    bigint id PK
    string supplier_name
    string email UK
    boolean archived
  }
  PURCHASE_ORDER {
    bigint id PK
    bigint supplier_id FK
    date order_date
    string status
    decimal total_amount
  }
  PURCHASE_ORDER_ITEM {
    bigint id PK
    bigint purchase_order_id FK
    bigint product_id FK
    int ordered_quantity
    int received_quantity
    decimal unit_price
  }
  PRODUCT {
    bigint id PK
    string sku UK
    string product_name
    int current_stock
    boolean archived
  }
  STOCK_MOVEMENT {
    bigint id PK
    bigint product_id FK
    string movement_type
    int quantity
    int stock_before
    int stock_after
    string reference
  }
```

## Prerequisites

- JDK 17 or later
- Maven 3.9 or later
- Node.js and npm (use a current Node LTS release)
- PostgreSQL 14 or later, local or hosted
- Expo Go or an Android/iOS simulator for native testing; a modern browser for Expo web

## PostgreSQL setup

Create a database and local user using your PostgreSQL administrator account. For example:

```sql
CREATE USER inventory_app WITH PASSWORD 'choose-a-local-password';
CREATE DATABASE inventory_db OWNER inventory_app;
```

Copy `backend/.env.example` to `backend/.env` and set `DB_USERNAME` and `DB_PASSWORD` to the local credentials. Keep `.env` private. When the backend first starts, Hibernate applies the entity schema to the selected database. Back up a hosted database before changing entity mappings; `ddl-auto=update` is convenient for this assessment project but does not replace a managed migration process.

## Backend setup and run

From the repository root:

```bash
cd backend
mvn clean package -DskipTests
mvn spring-boot:run
```

By default the API listens on port 8080. The health endpoint is `GET http://localhost:8080/api/health`.

Required backend environment variables:

| Variable | Purpose |
|---|---|
| `DB_URL` | JDBC URL, such as `jdbc:postgresql://localhost:5432/inventory_db` |
| `DB_USERNAME` | PostgreSQL username |
| `DB_PASSWORD` | PostgreSQL password |
| `PORT` | Optional deployment-assigned server port; takes precedence when set |
| `SERVER_PORT` | Optional local port; defaults to `8080` |
| `CORS_ALLOWED_ORIGINS` | Comma-separated browser origins allowed to call `/api`; local template defaults to `*`, while Render should use the exact Netlify HTTPS origin |

The application loads a local `backend/.env` file when present. Hosted services should set environment variables in the service dashboard and should not upload `.env` files. For Render, set `DB_URL` to a JDBC URL built from the hosted database's internal host, port, and database name, and set the username and password separately. Render's assigned `PORT` is read automatically.

## Frontend setup and run

```bash
cd frontend
npm ci
npm run start
```

Use the Expo terminal to open Android or iOS, or scan its QR code with Expo Go. For a browser:

```bash
npm run web
```

Create `frontend/.env` from `frontend/.env.example`. Set `EXPO_PUBLIC_API_URL` to the API base URL, including `/api`:

```env
EXPO_PUBLIC_API_URL=http://localhost:8080/api
```

For a physical phone, `localhost` points to the phone. Use the development computer's LAN address, for example `http://192.168.1.20:8080/api`, and ensure the phone can reach it. For a hosted build, set `EXPO_PUBLIC_API_URL` to the public HTTPS backend URL before building. The Expo config also accepts the existing local variable name `API_BASE_URL` for backward compatibility. Expo embeds this non-secret URL in the client bundle, so rebuild after changing it.

## REST API

All routes are under `/api`. JSON error responses contain `timestamp` and `message` fields. Validation errors return 400, missing resources return 404, and service-level argument conflicts return 409.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | API health response |
| GET, POST | `/products` | List active products; create a product |
| GET, PUT | `/products/{id}` | Read or update an active product |
| PATCH | `/products/{id}/archive` | Archive a product |
| GET, POST | `/suppliers` | List active suppliers; create a supplier |
| GET, PUT | `/suppliers/{id}` | Read or update an active supplier |
| PATCH | `/suppliers/{id}/archive` | Archive a supplier |
| GET, POST | `/purchase-orders` | List purchase orders; create a draft order |
| GET | `/purchase-orders/{id}` | Read an order and its items |
| PATCH | `/purchase-orders/{id}/submit` | Submit a draft order |
| POST | `/purchase-orders/{id}/receive` | Receive positive quantities for order item IDs |
| GET | `/purchase-orders/stock-movements/{productId}` | Read a product's movement history |

### Sample requests

Create a supplier:

```bash
curl -X POST http://localhost:8080/api/suppliers \
  -H 'Content-Type: application/json' \
  -d '{"supplierName":"Northwind Supplies","contactPerson":"A. Lee","email":"orders@example.com","phone":"555-0100","address":"Colombo"}'
```

Create a purchase order with multiple items (replace IDs with active records returned by the API):

```bash
curl -X POST http://localhost:8080/api/purchase-orders \
  -H 'Content-Type: application/json' \
  -d '{"supplierId":1,"orderDate":"2026-12-26","items":[{"productId":1,"orderedQuantity":10,"unitPrice":12.50},{"productId":2,"orderedQuantity":4,"unitPrice":80.00}]}'
```

The API calculates the total. A shortened response looks like:

```json
{
  "id": 23,
  "supplierId": 1,
  "supplierName": "Northwind Supplies",
  "orderDate": "2026-12-26",
  "status": "DRAFT",
  "totalAmount": 445.00,
  "items": [
    { "id": 41, "productId": 1, "orderedQuantity": 10, "receivedQuantity": 0, "unitPrice": 12.50, "lineTotal": 125.00 }
  ]
}
```

Submit and receive a partial amount. Use item IDs from the created order response:

```bash
curl -X PATCH http://localhost:8080/api/purchase-orders/23/submit

curl -X POST http://localhost:8080/api/purchase-orders/23/receive \
  -H 'Content-Type: application/json' \
  -d '{"receivedQuantities":{"41":3}}'
```

Receiving requests include the quantity received in that call, not the cumulative quantity. The order response reports cumulative `receivedQuantity`; pending quantity is `orderedQuantity - receivedQuantity`.

## Screenshots

Add assessment screenshots here, for example:

- Home and product list
- Supplier list and supplier details
- Purchase order creation and order details
- Partial receipt and completed order

No screenshots are currently included in this repository.

## Testing results

The following checks were run against the local project and database during final integration verification:

- `mvn test` completed successfully. There are currently no automated backend test classes, so the Maven test lifecycle did not execute a test suite.
- `mvn -DskipTests compile` completed successfully.
- `npx expo-doctor` passed all 20 checks, and `npx expo install --check` reported dependencies up to date.
- Expo Android and web exports completed successfully.
- Manual API verification covered product create/read/update/archive and low-stock reporting; supplier create/read/update/archive; a two-product order, submit, partial receipt, completion, stock quantities, and receipt audit rows.
- Zero/negative receipt quantities, a foreign item ID, and over-receipt were rejected. A multi-item over-receipt request left stock and receipt quantities unchanged, confirming rollback for that failure case.
- Dashboard source data counts were compared with PostgreSQL counts. Temporary E2E records created for that run were removed after verifying their IDs, SKUs, supplier email, order, and movement references.

The API/database currently supports `PURCHASE_RECEIPT` creation. `SOLD`, `DAMAGED`, and `ADJUSTMENT` are valid movement types in the entity and database constraint, but there are no service/API workflows to create them, so those operations were not tested. No Android device was attached during this verification; physical Expo Go screen interaction remains a manual check.

## Deployment preparation

### Spring Boot API on Render

`backend/Dockerfile` packages the Spring Boot application in a Java 17 runtime image. Create a [Render Web Service](https://render.com/docs/web-services) from the Git repository, set the service root directory to `backend`, select Docker, and use the included Dockerfile. Render supplies `PORT`, which the app honors; do not replace it with a fixed production port. Set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` in the Render service environment. After Netlify assigns a site domain, set `CORS_ALLOWED_ORIGINS` to that exact HTTPS origin (for example, `https://your-site.netlify.app`). The local default remains `*` until this environment variable is set. Set the health check path to `/api/health`.

### Hosted PostgreSQL

Create a [hosted PostgreSQL database](https://render.com/docs/postgresql), then connect the backend using its internal network host and JDBC URL in `DB_URL`, with `DB_USERNAME` and `DB_PASSWORD` set separately. Keep credentials in the backend service's secret environment settings. The current application initializes/updates the five tables with Hibernate at startup. This is not a versioned migration; review and back up production data before schema changes. Render's free PostgreSQL offering currently expires after 30 days, so it is suitable for a short assessment demo, not durable production data.

### Expo web client on Netlify

The root `netlify.toml` sets `frontend` as the base directory, runs `npm ci && npx expo export --platform web`, and publishes `dist`. Connect the GitHub repository to [Netlify](https://docs.netlify.com/build/configure-builds/overview/) and use those settings. In the Netlify site environment, set `EXPO_PUBLIC_API_URL` to the Render API origin plus `/api` (for example, `https://your-api.onrender.com/api`). Expo embeds this value at build time, so trigger a new deploy after changing it. No database credentials belong in Netlify or the frontend.

The API currently has no authentication and does not enable credentialed CORS. Set `CORS_ALLOWED_ORIGINS` in Render to the exact Netlify site origin after its domain is assigned. Netlify's Free plan currently includes 300 monthly usage credits and pauses projects if they reach the limit. Render's free web services spin down after 15 minutes idle and take about a minute to wake; its free PostgreSQL databases expire after 30 days. Review the providers' current limits before using free tiers for anything that needs persistent availability or data.

## GitHub preparation

The `main` branch is published to the configured GitHub repository. Deployment preparation changes should be reviewed and committed before updating the remote:

```bash
git push -u origin main
```

Review `git status` and `git log` before pushing. Do not commit credentials or `.env` files.

## Known limitations and assessment notes

- There is no authentication or role management. Do not expose sensitive operational data until access control is added.
- CORS defaults to allowing all origins for local development. Set `CORS_ALLOWED_ORIGINS` to the exact deployed frontend origin in Render; credentialed requests are not enabled.
- Hibernate `ddl-auto=update` is used instead of a migration tool.
- `SOLD`, `DAMAGED`, and `ADJUSTMENT` movement enum values exist, but no API workflow currently creates those movement records; stock receiving creates purchase receipt records.
- No automated backend test suite is present. Hosted deployment has not been performed.
- `npm audit --omit=dev` reports three moderate advisories in Expo's transitive `minimatch` dependency. npm's suggested automatic fix downgrades Expo to 52, so it was not applied because that is a breaking SDK change.
- The previous local API verification left a supplier archived, a completed purchase order, and associated receipt movements in the local database. See the safe read-only queries below before deciding whether to clean them up.
- Earlier local API verification records remain in the PostgreSQL database. See the read-only queries below; no database records were changed during this submission preparation.

### Read-only queries for previous verification records

These queries only inspect data; they do not update or delete it. The verification supplier had this generated email and the completed order was reported as ID 1. Confirm matches against the database before taking any later action.

```sql
-- Supplier created for the previous API exercise
SELECT id, supplier_name, email, archived
FROM suppliers
WHERE email = 'api-20261225185013@example.invalid';

-- Purchase order and supplier state
SELECT po.id, po.status, po.order_date, po.total_amount,
       s.id AS supplier_id, s.supplier_name, s.email, s.archived
FROM purchase_orders po
JOIN suppliers s ON s.id = po.supplier_id
WHERE po.id = 1;

-- Lines for that order, including the product names and received quantities
SELECT poi.id, poi.purchase_order_id, p.id AS product_id, p.product_name,
       poi.ordered_quantity, poi.received_quantity, poi.unit_price
FROM purchase_order_items poi
JOIN products p ON p.id = poi.product_id
WHERE poi.purchase_order_id = 1
ORDER BY poi.id;

-- Stock receipt audit rows associated with the order
SELECT id, product_id, movement_type, quantity, stock_before, stock_after,
       reference, created_at
FROM stock_movements
WHERE reference = 'PO-1'
ORDER BY created_at, id;

-- Current stock for products touched by that order
SELECT id, product_name, sku, current_stock
FROM products
WHERE id IN (
  SELECT product_id FROM purchase_order_items WHERE purchase_order_id = 1
)
ORDER BY id;
```
