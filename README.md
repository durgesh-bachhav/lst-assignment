# Mini CRM — Customer Management Module

A full-stack Customer Relationship Management (CRM) module that lets you **view, create, edit, search, filter, and delete** customer records. The application uses a real MySQL database and keeps a clean separation between the frontend, backend, validation, and database layers.

## Features

### Customer Management
- **List customers** in a table with name, email, phone, status, and creation date.
- **Create customers** via a validated form (name, email, phone, status).
- **Edit customers** — the edit form pre-populates existing data.
- **Delete customers** — requires a confirmation dialog before the record is removed.

### Search & Filter
- **Search by name** (live, case-insensitive substring match).
- **Filter by status** (`All`, `Active`, `Inactive`).
- Combined name + status filtering, with a one-click **Clear filters** button.

### UI & UX
- Clean, responsive interface built with **shadcn/ui** components (Card, Table, Badge, Dialog, AlertDialog, Select, Skeleton, Sonner).
- Loading skeletons, empty-state, and error states handled explicitly.
- Toast notifications for successful create/update/delete and API errors.
- List refreshes automatically after every mutation — **no full page reload needed**.
- Client and server side validation with meaningful error messages.

## Technology Stack

| Layer     | Tech                                                    |
| --------- | ------------------------------------------------------- |
| Frontend  | React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, Sonner |
| Backend   | Node.js, Express.js, TypeScript                          |
| Validation| Zod (server)                                            |
| ORM       | Prisma                                                  |
| Database  | MySQL 8.4 (via Docker Compose)                          |

## Prerequisites

- [Node.js](https://nodejs.org/) 18+ and `npm`
- [Docker](https://www.docker.com/) + Docker Compose (for the MySQL database)
- Optionally, an IDE with TypeScript support

## Project Structure

```text
.
├── client/                       # React + TypeScript frontend
│   ├── src/
│   │   ├── components/           # shadcn/ui primitives + customer components
│   │   ├── pages/                # CustomersPage
│   │   ├── services/             # API client for customers
│   │   ├── lib/                  # validation & utils
│   │   └── types/                # Customer types
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
│
└── server/                       # Express + TypeScript backend
    ├── src/
    │   ├── config/               # environment variable validation
    │   ├── lib/                  # Prisma client
    │   ├── middlewares/          # validation & error handling
    │   ├── modules/customers/    # controller, service, routes, schema, types
    │   └── app.ts / server.ts    # app setup & entry point
    ├── prisma/                   # schema + migrations
    ├── docker-compose.yml        # MySQL + phpMyAdmin
    ├── .env.example
    └── package.json
```

## Getting Started

### 1. Clone and install dependencies

```bash
# Backend
cd server
npm install

# Frontend (in a separate terminal)
cd client
npm install
```

### 2. Configure environment variables

Copy the example env files and adjust values if needed:

```bash
# Backend
cd server
cp .env.example .env

# Frontend
cd client
cp .env.example .env
```

**Server `.env`** (`server/.env`):

| Variable            | Description                                     | Default                          |
| ------------------- | ----------------------------------------------- | -------------------------------- |
| `MYSQL_ROOT_PASSWORD` | Root password for the MySQL container        | `rootpassword`                   |
| `MYSQL_DATABASE`    | Database name                                    | `mini_crm`                       |
| `MYSQL_USER`        | App database user                                | `crm_user`                       |
| `MYSQL_PASSWORD`    | App database password                            | `crm_password`                   |
| `MYSQL_PORT`        | Port exposed on the host for MySQL               | `3306`                           |
| `DATABASE_URL`      | Prisma connection string (see below)             | `mysql://crm_user:crm_password@localhost:3306/mini_crm` |
| `PORT`              | Backend API port                                 | `4000`                           |
| `NODE_ENV`          | `development` / `production` / `test`            | `development`                    |
| `CLIENT_ORIGIN`     | Allowed CORS origin for the frontend             | `http://localhost:5173`          |

**Client `.env`** (`client/.env`):

| Variable         | Description                  | Default                       |
| ---------------- | ---------------------------- | ----------------------------- |
| `VITE_API_URL`   | Backend API base URL         | `http://localhost:4000/api`   |

### 3. Start the database with Docker Compose

```bash
cd server
docker compose up -d
```

This starts:
- **MySQL 8.4** (`mini-crm-mysql`) on port `3306`, reading its credentials from the environment variables above. Data is persisted in a named Docker volume (`mysql-data`) so it survives container restarts.
- **phpMyAdmin** (`mini-crm-phpmyadmin`) on `http://localhost:8080` for browsing the database.

> `DATABASE_URL` already matches the credentials used by `docker-compose.yml`, so no extra configuration is required as long as you use the default values.

To stop the containers: `docker compose down` (add `-v` to also delete the data volume).

### 4. Run Prisma migrations

With MySQL up and running, apply the schema:

```bash
cd server
npx prisma migrate deploy
```

To create a new migration during development instead, use `npm run prisma:migrate`.

### 5. Start the backend

```bash
cd server
npm run dev          # development (tsx watch) — http://localhost:4000
```

You can verify it's up by hitting the health endpoint: `GET http://localhost:4000/api/health`.

### 6. Start the frontend

```bash
cd client
npm run dev          # development (Vite) — http://localhost:5173
```

Open **http://localhost:5173** in your browser to use the application.

## API Endpoints

All endpoints are prefixed with `/api`. Responses are consistently wrapped:

```json
// Success
{ "success": true, "data": ... }

// Error
{ "success": false, "error": { "message": "...", "details": { "field": ["..."] } } }
```

### Health

| Method | Endpoint      | Description          |
| ------ | ------------- | -------------------- |
| `GET`  | `/api/health` | API liveness check   |

### Customers

| Method   | Endpoint             | Description                                   | Success Code |
| -------- | -------------------- | --------------------------------------------- | ------------ |
| `GET`    | `/api/customers`     | List all customers (ordered by newest first)  | `200`        |
| `POST`   | `/api/customers`     | Create a customer                             | `201`        |
| `PUT`    | `/api/customers/:id` | Update a customer (full replacement)          | `200`        |
| `DELETE` | `/api/customers/:id` | Delete a customer                             | `200`        |

### Example Payload

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+91 9876543210",
  "status": "Active"
}
```

### Error Codes

| Status | Meaning                                                     |
| ------ | ----------------------------------------------------------- |
| `400`  | Validation failed (Zod) — details returned per field        |
| `404`  | Customer not found, or unknown route                        |
| `409`  | Duplicate email — a customer with that email already exists |
| `500`  | Internal server error (details hidden from the client)      |

### Curl Examples

```bash
# List customers
curl http://localhost:4000/api/customers

# Create a customer
curl -X POST http://localhost:4000/api/customers \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","phone":"+91 9876543210","status":"Active"}'

# Update a customer
curl -X PUT http://localhost:4000/api/customers/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@example.com","phone":"+91 9876543210","status":"Inactive"}'

# Delete a customer
curl -X DELETE http://localhost:4000/api/customers/1
```

## Available Scripts

### Server (`server/`)

| Command                    | Description                              |
| -------------------------- | ---------------------------------------- |
| `npm run dev`              | Run the API in development mode          |
| `npm run build`            | Compile TypeScript to `dist/`            |
| `npm start`                | Run the compiled build                   |
| `npm run prisma:generate`  | Generate the Prisma client               |
| `npm run prisma:migrate`   | Create/apply a dev migration             |
| `npm run prisma:deploy`    | Apply migrations (production-safe)       |
| `npm run prisma:studio`    | Open Prisma Studio to browse the database|

### Client (`client/`)

| Command                | Description                       |
| ---------------------- | --------------------------------- |
| `npm run dev`          | Start the Vite dev server         |
| `npm run build`        | Type-check and build for production |
| `npm run preview`      | Preview the production build      |
| `npm run lint`         | Run ESLint                        |
| `npm run typecheck`    | Run TypeScript type checking      |
| `npm run format`       | Format code with Prettier         |

## Database Model

The `Customer` table (`customers`):

| Field       | Type     | Notes                                   |
| ----------- | -------- | --------------------------------------- |
| `id`        | `Int`    | Primary key, auto-increment             |
| `name`      | `String` | Required                                |
| `email`     | `String` | Required, **unique**                    |
| `phone`     | `String` | Required                                |
| `status`    | `String` | `Active` or `Inactive`                  |
| `createdAt` | `DateTime` | Auto-generated timestamp              |

## Implementation Notes & Assumptions

- **Update is a full replacement** (`PUT`): the update endpoint requires all fields and replaces the whole record. The frontend always submits the complete form.
- **Filtering is client-side.** `GET /api/customers` returns all records; name search and status filtering happen in the browser. This is sufficient for the expected dataset size.
- **Search matches by name only**, case-insensitively; the status dropdown filters exactly.
- **Duplicate email handling:** the database `UNIQUE` constraint plus Prisma error mapping return `409 Conflict` with a friendly message on both create and update.
- **Invalid IDs:** non-numeric, non-positive, or non-integer `:id` values are rejected by Zod with `400`; a well-formed ID that doesn't exist returns `404`.
- **No credentials are hardcoded** — all database credentials and server config come from environment variables, with `.env.example` files showing the required keys.