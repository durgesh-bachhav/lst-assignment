# Mini CRM — Customer Management Module

A full-stack Customer Relationship Management (CRM) module that lets you view, create, edit, search, filter, and delete customer records.

The application is split into two parts:

- **`client/`** — React + TypeScript frontend styled with Tailwind CSS and shadcn/ui.
- **`server/`** — Express + TypeScript REST API using Zod for validation and Prisma ORM backed by MySQL (run via Docker Compose).

## Technology Stack

| Layer      | Technology                                       |
| ---------- | ------------------------------------------------ |
| Frontend   | React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui |
| Backend    | Node.js, Express, TypeScript, Zod                |
| Database   | MySQL 8.4 (via Docker Compose), Prisma ORM       |
| Testing    | Vitest, Supertest (API), React Testing Library (UI) |

## Prerequisites

- **Node.js** ≥ 18 (developed against Node 24)
- **npm**
- **Docker** with Docker Compose

## Project Structure

```text
.
├── client/                 # React + TypeScript frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── customers/  # Customer-specific UI (form, table, dialogs, filters)
│   │   │   └── ui/         # shadcn/ui components
│   │   ├── lib/            # Client-side validation, utils
│   │   ├── pages/          # CustomersPage
│   │   ├── services/       # API client / service layer
│   │   ├── test/           # Vitest setup
│   │   └── types/          # Shared TypeScript types
│   └── .env.example
│
└── server/                 # Express + TypeScript backend
    ├── prisma/
    │   ├── schema.prisma   # Customer model
    │   └── migrations/     # Generated migrations
    ├── src/
    │   ├── config/         # env.ts (validated with Zod)
    │   ├── lib/            # Prisma client singleton
    │   ├── middlewares/    # validation + error handling
    │   ├── modules/
    │   │   └── customers/  # controller, service, routes, schema, types
    │   ├── routes/         # API router
    │   ├── app.ts
    │   └── server.ts
    ├── test/               # API integration tests + Vitest setup
    ├── docker-compose.yml  # MySQL container
    ├── .env.example
    └── package.json
```

## Environment Variable Configuration

### Server (`server/.env`)

Copy `server/.env.example` to `server/.env` and adjust as needed:

| Variable              | Description                                        | Default            |
| --------------------- | -------------------------------------------------- | ------------------ |
| `MYSQL_ROOT_PASSWORD` | Root password for the MySQL container               | `rootpassword`     |
| `MYSQL_DATABASE`      | Database name                                       | `mini_crm`         |
| `MYSQL_USER`          | Non-root MySQL user                                 | `crm_user`         |
| `MYSQL_PASSWORD`      | Password for `MYSQL_USER`                           | `crm_password`     |
| `MYSQL_PORT`          | Host port mapped to MySQL's `3306`                  | `3306`             |
| `DATABASE_URL`        | Prisma connection string to the containerized MySQL | `mysql://crm_user:crm_password@localhost:3306/mini_crm` |
| `PORT`                | Backend HTTP port                                   | `5000`             |
| `NODE_ENV`            | Runtime environment                                 | `development`      |
| `CLIENT_ORIGIN`       | Allowed CORS origin for the frontend                | `http://localhost:5173` |

### Client (`client/.env`)

Copy `client/.env.example` to `client/.env`:

| Variable        | Description                            | Default                   |
| --------------- | -------------------------------------- | ------------------------- |
| `VITE_API_URL`  | Base URL of the backend API            | `http://localhost:5000/api` |

## MySQL Setup (Docker Compose)

All database configuration is read from environment variables and data is persisted in a named Docker volume (`mysql-data`).

From the `server/` folder:

```bash
docker compose up -d
```

This pulls the `mysql:8.4` image and starts the container named `mini-crm-mysql`.

To stop the database:

```bash
docker compose down
```

> The containerized database listens on `localhost:3306`. Point Prisma's `DATABASE_URL` at it using the credentials defined in your `.env` (see the table above). To connect from the backend running on the host machine, use `localhost`; the value in `.env.example` already matches the default credentials.

> **Note:** Prisma Migrate needs to create a temporary *shadow database* during development. The MySQL user used for development must have privileges to create databases. The setup in `.env.example` uses a dedicated user (`crm_user`) — if you customize the user, grant it the same privileges, e.g.:
>
> ```sql
> GRANT ALL PRIVILEGES ON `mini_crm`.* TO 'crm_user'@'%';
> GRANT CREATE, ALTER, DROP, REFERENCES, INDEX, SELECT, INSERT, UPDATE, DELETE ON `prisma_migrate_shadow_db%`.* TO 'crm_user'@'%';
> FLUSH PRIVILEGES;
> ```

## Prisma Migration Commands

Run from the `server/` folder.

Create/apply a migration in development:

```bash
npm run prisma:migrate
```

Apply existing migrations to a database (e.g., production):

```bash
npm run prisma:deploy
```

Generate the Prisma Client (also runs automatically after a migration):

```bash
npm run prisma:generate
```

## Running Tests

### Backend API tests (integration)

The backend test suite is an integration suite written with **Vitest + Supertest**. It runs against a dedicated `mini_crm_test` database in the same MySQL container, so it never touches your development data. Before each test the `customers` table is truncated.

The test user needs privileges on the test database:

```sql
GRANT ALL PRIVILEGES ON `mini_crm_test`.* TO 'crm_user'@'%';
FLUSH PRIVILEGES;
```

Run from the `server/` folder (MySQL must be running via `docker compose up -d`):

```bash
npm test
```

The test bootstrap creates the `mini_crm_test` database if it does not exist, applies the Prisma migrations to it, and runs the suite (19 tests covering CRUD, validation, duplicate emails, invalid IDs, and error handling).

### Frontend tests (unit/component)

The frontend suite is written with **Vitest + React Testing Library + jsdom** and does not require the backend — the API service is mocked. It covers form validation, the API client, and the UI components (table, filters, form dialog, delete dialog, and the full customer page).

Run from the `client/` folder:

```bash
npm test
```

## Backend Setup & Run

```bash
cd server
cp .env.example .env        # configure as needed
npm install
docker compose up -d        # start MySQL
npm run prisma:migrate      # create the schema
npm run dev                 # start the API (tsx watch)
```

The API runs at `http://localhost:5000`. Health check: `GET http://localhost:5000/api/health`.

Build for production:

```bash
npm run build
npm start
```

## Frontend Setup & Run

```bash
cd client
cp .env.example .env        # configure VITE_API_URL
npm install
npm run dev
```

Open `http://localhost:5173`. The app connects to the backend at the `VITE_API_URL` configured above.

Other useful commands:

```bash
npm run build       # type-check + production build
npm run lint        # ESLint
npm run typecheck   # TypeScript type-check
```

## API Endpoints

Base URL: `http://localhost:5000/api`

| Method   | Endpoint             | Description                     | Status Codes                          |
| -------- | -------------------- | ------------------------------- | ------------------------------------- |
| `GET`    | `/api/customers`     | Retrieve all customers          | `200`                                 |
| `POST`   | `/api/customers`     | Create a new customer           | `201` / `400` / `409`                 |
| `PUT`    | `/api/customers/:id` | Update an existing customer     | `200` / `400` / `404` / `409`         |
| `DELETE` | `/api/customers/:id` | Delete a customer               | `200` / `400` / `404`                 |

### Request Body (`POST` / `PUT`)

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+91 9876543210",
  "status": "Active"
}
```

- `name`, `email`, `phone` — required strings.
- `email` — must be a valid email format and unique across customers.
- `status` — must be exactly `Active` or `Inactive`.

### Response Format

Successful responses:

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+91 9876543210",
    "status": "Active",
    "createdAt": "2026-08-17T17:56:16.403Z"
  }
}
```

Error responses:

```json
{
  "success": false,
  "error": {
    "message": "Validation failed",
    "details": { "email": ["Email must be a valid email address"] }
  }
}
```

## Assumptions & Implementation Details

- **Duplicate emails** are rejected with `409 Conflict` (enforced by a unique index in MySQL and caught by the API).
- **Invalid / non-existent IDs** return `400` (malformed id) or `404` (record not found).
- **Search & filter** are implemented client-side: the API returns all customers and the frontend filters by name (case-insensitive substring) and status.
- **After create/edit/delete**, the frontend re-fetches the customer list so the table stays in sync without a full page refresh; success/error feedback is shown with Sonner toasts.
- **Client-side validation** mirrors the server rules (required fields, email format) and shows inline error messages; server validation errors are surfaced in the form via the API error message.
- **Status** is stored as a `String` (`Active`/`Inactive`) and validated with a Zod enum on the backend and at the UI level on the frontend.
- The frontend relies on `VITE_API_URL` for the API base URL; no hardcoded database credentials appear anywhere. The server reads all credentials from environment variables.
- No database tables are created by hand — the schema is managed entirely through Prisma migrations.