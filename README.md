# Coding Assignment: Mini CRM — Customer Management Module

## Objective

Build a small **Customer Relationship Management (CRM)** module that allows users to view, create, edit, search, filter, and delete customer records.

The application should use a real MySQL database and follow a clean separation between the frontend, backend, validation, and database layers.

## Technology Stack

### Frontend

* React.js with TypeScript
* Tailwind CSS + shadcn ui

### Backend

* Node.js
* Express.js
* TypeScript
* Zod for request validation
* Prisma ORM

### Database

* MySQL

---

## 1. Database Setup

Use **Prisma ORM with MySQL** to persist customer data.

Use **Docker Compose** to run the MySQL database for local development.

* Add a `docker-compose.yml` file inside the `server/` folder.
* The MySQL service should read its configuration (database name, user, password, port) from environment variables rather than hardcoded values.
* Use a named volume so data persists across container restarts.
* Document the `docker compose up -d` command (and how to point Prisma's `DATABASE_URL` at the containerized database) in the README.

Create a `Customer` model with at least the following fields:

| Field       | Requirements                      |
| ----------- | ---------------------------------- |
| `id`        | Primary key, auto-generated       |
| `name`      | Required                          |
| `email`     | Required and unique               |
| `phone`     | Required                          |
| `status`    | `Active` or `Inactive`            |
| `createdAt` | Automatically generated timestamp |

You may add additional fields if required.

### Requirements

* Configure Prisma to connect to MySQL.
* Create the Prisma schema.
* Run a **proper Prisma migration** to create/update the database.
* Do **not** manually write SQL for creating the database tables.
* Do **not** use an in-memory array, JSON file, or other temporary storage.
* All customer data must be persisted in MySQL through Prisma.

---

## 2. Backend API

Build a RESTful API for customer management.

| Method   | Endpoint             | Description                  |
| -------- | --------------------- | ---------------------------- |
| `GET`    | `/api/customers`     | Retrieve all customers       |
| `POST`   | `/api/customers`     | Create a new customer        |
| `PUT`    | `/api/customers/:id` | Update an existing customer  |
| `DELETE` | `/api/customers/:id` | Delete a customer            |

### API Requirements

* Use Prisma for all database operations.
* Use **Zod** for request validation.
* Validate required fields and data formats.
* Validate that the email address is in a valid format.
* Handle duplicate email addresses appropriately.
* Return appropriate HTTP status codes.
* Return clear and consistent JSON responses.
* Handle invalid customer IDs and non-existent records gracefully.
* Handle database/API errors without exposing unnecessary internal details.

### Example Customer Payload

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+91 9876543210",
  "status": "Active"
}
```

---

## 3. Frontend — Customer Management Page

Build a single-page customer management interface using **React, TypeScript, and Tailwind CSS**.

### Customer List

Display customers in a table with at least:

* Name
* Email
* Phone
* Status
* Actions

Actions should include:

* Edit
* Delete

### Create Customer

Provide a form to create a new customer.

The form should include:

* Name
* Email
* Phone
* Status

Basic validation is required:

* Required fields must not be empty.
* Email must have a valid format.
* Display meaningful validation/error messages.
* Handle API errors appropriately.

### Edit Customer

Users should be able to edit an existing customer's information.

The edit form should:

* Pre-populate the existing customer data.
* Allow the user to update the fields.
* Validate the updated data.
* Update the database through the API.

### Delete Customer

Deleting a customer must require a **confirmation step**.

For example:

> Are you sure you want to delete this customer?

The customer should only be deleted after the user confirms the action.

### Search & Filter

Add a search/filter interface that allows users to filter customers by:

* Customer name
* Status

The list should update based on the selected search/filter criteria.

---

## 4. UI & User Experience

The interface should be clean, responsive, and easy to use.

Include appropriate states for:

* Loading
* Empty customer list
* Form submission
* API errors
* Validation errors
* Delete confirmation

After a successful **create, edit, or delete**, the customer list should reflect the latest data **without requiring a full page refresh**.

---

## 5. Code Quality

The implementation should demonstrate:

* TypeScript best practices.
* Reusable React components where appropriate.
* Clean API/service structure.
* Proper separation of concerns.
* Environment variables for sensitive/configurable values.
* Meaningful naming conventions.
* Basic error handling.
* No hardcoded database credentials.
* No unnecessary duplication.

---

## 6. Expected Project Structure

The exact structure is up to you, but a reasonable separation could look like:

```text
project/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   └── ...
│
├── server/
│   ├── src/
│   │   ├── modules/
│   │   │   └── customers/
│   │   │       ├── customer.controller.ts
│   │   │       ├── customer.service.ts
│   │   │       ├── customer.routes.ts
│   │   │       ├── customer.schema.ts
│   │   │       ├── customer.types.ts
│   │   │       └── index.ts
│   │   │
│   │   ├── config/
│   │   │   └── env.ts
│   │   │
│   │   ├── lib/
│   │   │   └── prisma.ts
│   │   │
│   │   ├── middlewares/
│   │   │   ├── error.middleware.ts
│   │   │   └── validation.middleware.ts
│   │   │
│   │   ├── routes/
│   │   │   └── index.ts
│   │   │
│   │   ├── app.ts
│   │   └── server.ts
│   │
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   │
│   ├── docker-compose.yml
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
└── README.md
```

This structure is only a suggestion. You may organize the project differently as long as the application remains maintainable and well structured.

---

## 7. README Requirements

Include a `README.md` containing:

1. Project overview.
2. Technology stack.
3. Prerequisites.
4. Environment variable configuration.
5. MySQL setup instructions, including how to start the database via Docker Compose (`docker compose up -d`).
6. Prisma migration commands.
7. Backend setup and run instructions.
8. Frontend setup and run instructions.
9. API endpoint documentation.
10. Any assumptions or additional implementation details.

---

## 8. Submission Requirements

The submission should include:

* Complete frontend source code.
* Complete backend source code.
* Prisma schema.
* Prisma migration files.
* `docker-compose.yml` for the MySQL database.
* README with setup instructions.
* `.env.example` containing the required environment variables without exposing real credentials.

### Important

The application should be fully functional after following the README setup instructions.

**The primary goal is to demonstrate your ability to build a complete full-stack feature with React, TypeScript, Express, Zod, Prisma, and MySQL, while maintaining clean code and a good user experience.**

---

## Frontend UI Component Guidelines

Use **shadcn/ui** as the primary UI component library for the frontend.

Do not manually recreate UI components when an equivalent shadcn/ui component is available.

### Installation Rule

Install shadcn/ui components **on demand**.

Before implementing a UI element, check whether shadcn/ui provides a suitable component. If it does, install and use that component.

For example:

```bash
npx shadcn@latest add button
```

or:

```bash
npx shadcn@latest add dialog
```

Do not install the entire shadcn/ui component library unnecessarily.

### Preferred Components

Use the following components where appropriate:

* `Button` — primary, secondary, edit, delete, cancel actions
* `Input` — text, email, phone, and search inputs
* `Label` — form field labels
* `Form` — form structure and validation UI
* `Select` — customer status selection
* `Table` — customer listing
* `Dialog` — create/edit customer forms
* `AlertDialog` — delete confirmation
* `Card` — content sections
* `Badge` — Active/Inactive status
* `Sonner` — success/error notifications
* `Skeleton` — loading states
* `DropdownMenu` — row actions where appropriate
* `Separator` — visual separation
* `Textarea` — multiline fields if required
* `Tooltip` — additional action information
* `Popover` — contextual/popover content
* `Calendar` — date selection if required
* `Command` — searchable selection/dropdown if required
* `Sheet` — mobile/sidebar forms if required
* `Tabs` — tabbed content if required
* `Pagination` — pagination if implemented

### Important

The agent should **not install components simply because they are listed above**.

Install a component only when it is actually required by the implementation.

Example:

```bash
npx shadcn@latest add table dialog alert-dialog badge
```

Then import and use the generated components from:

```text
src/components/ui/
```

Prefer composing shadcn/ui components together rather than creating custom equivalents.

For example:

```text
Customer Page
├── Card
├── Input
├── Select
├── Button
├── Table
├── Badge
├── Dialog
└── AlertDialog
```

Maintain a consistent shadcn/ui-based design throughout the application.