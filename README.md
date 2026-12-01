# E-Library: Node.js, Express, MySQL, Session Auth & RBAC

A full-stack e-library web application built for a web programming lab (*Praktikum Web*). Admins manage the book catalog and review book proposals; members submit proposals. The app uses server-side rendering (EJS), session-based authentication, role-based access control, and a layered clean-code architecture.

## Table of Contents

1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Architecture](#architecture)
5. [Getting Started](#getting-started)
6. [Environment Variables](#environment-variables)
7. [Database Schema](#database-schema)
8. [Roles and Permissions](#roles-and-permissions)
9. [Routes and API Reference](#routes-and-api-reference)
10. [Validation Rules](#validation-rules)
11. [Error Handling](#error-handling)
12. [Security](#security)
13. [Testing Guide](#testing-guide)
14. [Screenshots](#screenshots)
15. [Known Limitations and Roadmap](#known-limitations-and-roadmap)
16. [Lab Assignments](#lab-assignments)

## Features

- **Authentication**: register, login, and logout with session cookies. Passwords are hashed with bcrypt (10 salt rounds).
- **RBAC**: two roles, `admin` and `member`, enforced on the server by middleware, not only hidden in the UI.
- **Book catalog**: admins add books; everyone logged in sees the catalog with author names (SQL `JOIN`).
- **Book proposals**: members propose books (title, author name, reason). Admins approve or reject each proposal, and the status badge updates (pending, approved, rejected).
- **REST API** for authors and books, intended for Postman testing.
- **Joi validation** for every write request, reporting all errors at once.
- **Centralized error handling** through one error middleware and a custom `AppError` class.
- **Database migration script** that creates the schema and seeds a default admin.
- **Connection pooling** with `mysql2` (up to 10 connections).
- **Parameterized queries** everywhere, which prevents SQL injection.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Runtime | Node.js |
| Web framework | Express 4 |
| Database | MySQL (driver: `mysql2`, promise API) |
| Templating | EJS |
| UI | Bootstrap 5.3.3 (CDN) |
| Auth | `express-session`, `bcrypt` |
| Validation | Joi 17 |
| Config | `dotenv` |

Dependencies and versions (`package.json`): `express ^4.22.3`, `mysql2 ^3.11.3`, `dotenv ^16.4.5`, `joi ^17.13.3`, `ejs ^3.1.10`, `bcrypt ^5.1.1`, `express-session ^1.18.1`.

## Project Structure

```
praktikum-web-mysql/
├── src/
│   ├── config/
│   │   └── db.js                    # MySQL connection pool
│   ├── controllers/                 # Handle requests, call services, send responses
│   │   ├── auth.controller.js       # Login, register, logout
│   │   ├── author.controller.js     # Author API endpoints
│   │   ├── book.controller.js       # Dashboard and book endpoints
│   │   └── request.controller.js    # Book proposals and status updates
│   ├── services/                    # Database queries only
│   │   ├── auth.service.js
│   │   ├── author.service.js
│   │   ├── book.service.js
│   │   └── request.service.js
│   ├── middlewares/
│   │   ├── auth.middleware.js       # isAuthenticated, authorizeRole
│   │   ├── error.middleware.js      # Centralized error handler
│   │   └── validate.middleware.js   # Joi validation factory
│   ├── schemas/                     # Joi schemas
│   │   ├── auth.schema.js
│   │   ├── author.schema.js
│   │   ├── book.schema.js
│   │   └── request.schema.js
│   ├── utils/
│   │   └── app-error.util.js        # Custom error class
│   └── app.js                       # Express setup, session, EJS, routes
├── views/
│   ├── login.ejs
│   ├── register.ejs
│   └── dashboard.ejs                # One dashboard for both roles
├── .env                             # Secrets (not committed)
├── .gitignore
├── migrate.js                       # Schema migration and admin seeder
├── package.json
└── server.js                        # Entry point
```

## Architecture

A request flows through these layers:

```
Route → Middleware (auth, role, validation) → Controller → Service → MySQL
                          │
                          └── any error → next(error) → Error Handler
```

- **Routes** (`app.js`) wire URLs to middleware and controllers.
- **Middleware** checks login, role, and input validity before the controller runs.
- **Controllers** know about `req` and `res`, but contain no SQL.
- **Services** contain all SQL and know nothing about HTTP.
- **Error handler** is registered last and catches everything passed to `next(error)`.

## Getting Started

### Prerequisites

- Node.js and npm
- A running MySQL server (XAMPP, Laragon, MySQL Server, and so on)

### Installation

```bash
git clone <your-repo-url> praktikum-web-mysql
cd praktikum-web-mysql
npm install
```

Starting from scratch instead:

```bash
mkdir praktikum-web-mysql && cd praktikum-web-mysql
npm init -y
npm install express mysql2 dotenv joi ejs bcrypt express-session
```

### Configure

Create a `.env` file in the project root (see [Environment Variables](#environment-variables)).

### Create the database

```bash
npm run migrate
```

> **Warning:** the migration runs `DROP TABLE IF EXISTS` on all four tables, so **all existing data is erased** each time. Use it for development only.

### Run

```bash
npm start
```

Open <http://localhost:3000>.

### Default admin (development only)

| Email | Password |
| --- | --- |
| `admin@elibrary.com` | `admin123` |

Change this password, or remove the seeder, before any real deployment. New accounts registered through the form are always `member`.

## Environment Variables

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=praktikum_db
DB_PORT=3306
PORT=3000
SESSION_SECRET=a_long_random_string
```

| Variable | Purpose |
| --- | --- |
| `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | MySQL connection |
| `DB_PORT` | MySQL port (listed in `.env`; note the current code does not pass it to the pool, so a non-default port needs a small change in `db.js` and `migrate.js`) |
| `PORT` | HTTP port (default `3000`) |
| `SESSION_SECRET` | Key used to sign the session cookie. Use a long random value. |

`.env` and `node_modules/` are listed in `.gitignore`. Never commit `.env`.

## Database Schema

Two one-to-many relationships:

- `authors` 1 — N `books` (`ON DELETE CASCADE`: deleting an author deletes their books)
- `users` 1 — N `book_requests` (`ON DELETE CASCADE`: deleting a user deletes their proposals)

### `users`

| Column | Type | Notes |
| --- | --- | --- |
| id | INT, PK, AUTO_INCREMENT | |
| name | VARCHAR(100) | NOT NULL |
| email | VARCHAR(100) | UNIQUE, NOT NULL |
| password | VARCHAR(255) | bcrypt hash |
| role | ENUM('admin','member') | default `member` |

### `authors`

| Column | Type | Notes |
| --- | --- | --- |
| id | INT, PK, AUTO_INCREMENT | |
| name | VARCHAR(100) | NOT NULL |
| email | VARCHAR(100) | UNIQUE, NOT NULL |

### `books`

| Column | Type | Notes |
| --- | --- | --- |
| id | INT, PK, AUTO_INCREMENT | |
| title | VARCHAR(150) | NOT NULL |
| author_id | INT | FK to `authors(id)`, ON DELETE CASCADE |
| published_year | INT | |
| stock | INT | default 0 |

### `book_requests`

| Column | Type | Notes |
| --- | --- | --- |
| id | INT, PK, AUTO_INCREMENT | |
| user_id | INT | FK to `users(id)`, ON DELETE CASCADE, NOT NULL |
| title | VARCHAR(150) | NOT NULL |
| author_name | VARCHAR(100) | NOT NULL |
| reason | TEXT | optional |
| status | ENUM('pending','approved','rejected') | default `pending` |

## Roles and Permissions

| Capability | Guest | Member | Admin |
| --- | :---: | :---: | :---: |
| Register / log in | yes | n/a | n/a |
| View dashboard and catalog | no | yes | yes |
| Propose a book | no | yes | no |
| Add a book (form) | no | no | yes |
| View all proposals | no | no | yes |
| Approve / reject a proposal | no | no | yes |

Middleware:

- `isAuthenticated`: requires `req.session.user`. Browsers are redirected to `/login`; other clients get a 401 `AppError`.
- `authorizeRole(...roles)`: requires the session user's role to be in the list; otherwise a 403 `AppError` ("Akses ditolak! Anda tidak memiliki hak akses.").

## Routes and API Reference

### Web pages (session and RBAC protected)

| Method | URL | Middleware | Description |
| --- | --- | --- | --- |
| GET | `/` | none | Redirects to `/dashboard` |
| GET | `/login` | none | Login form |
| POST | `/login` | `validate(loginSchema)` | Log in, create session |
| GET | `/register` | none | Registration form |
| POST | `/register` | `validate(registerSchema)` | Register a member |
| GET | `/logout` | none | Destroy session |
| GET | `/dashboard` | `isAuthenticated` | Role-specific dashboard |
| POST | `/books/add` | `isAuthenticated`, `authorizeRole('admin')`, `validate(createBookSchema)` | Admin adds a book |
| POST | `/books/propose` | `isAuthenticated`, `authorizeRole('member')`, `validate(createRequestSchema)` | Member proposes a book |
| POST | `/requests/:id/status` | `isAuthenticated`, `authorizeRole('admin')`, `validate(updateRequestStatusSchema)` | Admin approves or rejects a proposal |

### REST API (for Postman)

> These routes currently have **no authentication**. See [Known Limitations](#known-limitations-and-roadmap).

| Method | URL | Body | Success response |
| --- | --- | --- | --- |
| POST | `/api/v1/authors` | `{ "name": "...", "email": "..." }` | `201 { status, data: { id, name, email } }` |
| DELETE | `/api/v1/authors/:id` | none | `200 { status, message }` (also deletes the author's books) |
| GET | `/api/v1/books` | none | `200 { status, data: [ ...books with author_name ] }` |
| POST | `/api/v1/books` | `{ "title", "author_id", "published_year", "stock" }` | `201 { status, data: {...} }` |
| PATCH | `/api/v1/books/:id` | `{ "title": "..." }` | `200 { status, message }` |

Example:

```bash
curl -X POST http://localhost:3000/api/v1/authors \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"name":"Tere Liye","email":"tereliye@mail.com"}'
```

Always send `Accept: application/json` from API clients so errors come back as JSON (see [Error Handling](#error-handling)).

## Validation Rules

| Schema | Rules |
| --- | --- |
| register | `name` required, max 100; `email` valid, max 100; `password` min 6 |
| login | `email` valid; `password` required |
| createAuthor | `name` required, max 100; `email` valid, max 100 |
| createBook | `title` required, max 150; `author_id` integer; `published_year` integer between 1000 and the current year; `stock` integer ≥ 0, default 0 |
| updateBook | `title` required, max 150 |
| createRequest | `title` required, max 150; `author_name` required, max 100; `reason` optional |
| updateRequestStatus | `status` must be `approved` or `rejected` |

The `validate` middleware uses `abortEarly: false` (all errors reported together) and replaces `req.body` with the converted, defaulted values.

## Error Handling

- `AppError` extends `Error` with `statusCode`, `status` (`fail` for 4xx, `error` otherwise) and `isOperational`.
- Controllers wrap their logic in `try/catch` and call `next(error)`.
- `errorHandler` sends only the **message**, never the stack trace, so database internals do not leak.
  - Browser requests (`req.accepts('html')`): an `alert` with the message, then back.
  - Other clients: JSON `{ "status": "fail", "message": "..." }` with the matching HTTP status.
- Duplicate email on register (`ER_DUP_ENTRY`) is caught in the controller and shown as a friendly message.

## Security

What the app does:

- bcrypt password hashing; passwords are never stored or logged in plain text.
- Parameterized queries (`pool.execute` with `?`) in every service.
- Server-side RBAC on every protected route.
- Joi validation on all write endpoints.
- EJS `<%= %>` escapes output in views.
- Identical login error for wrong email and wrong password (no account enumeration).
- The proposer's ID comes from the session, not from the form.
- Secrets come from `.env`.

See the next section for what is missing.

## Testing Guide

Suggested manual test order (each step builds on the previous one):

1. `npm run migrate`, then `npm start`.
2. Open `/login` and confirm the form renders.
3. Register a member; check the password in `users` is a `$2b$...` hash.
4. Register the same email again; expect "Email tersebut sudah terdaftar!".
5. Log in with a wrong password; expect an error message.
6. Open `/dashboard` while logged out; expect a redirect to `/login`.
7. Log in as admin. Create an author via `POST /api/v1/authors` (there is no author form yet).
8. Add a book via the dashboard form using that author's ID.
9. Try a future `published_year`; expect a validation error and no insert.
10. Log in as the member: confirm only the proposal form and catalog show. Submit a proposal and check `book_requests` has status `pending`.
11. As the member, send `POST /books/add`; expect 403.
12. As admin, approve one proposal and reject another; badges turn green and red.
13. `GET /api/v1/books`, `PATCH /api/v1/books/1`, and `DELETE /api/v1/authors/:id`; confirm the author's books disappear (cascade).
14. Log out and confirm `/dashboard` redirects to `/login`.

## Screenshots

Add your own screenshots here, for example in a `docs/` folder:

```md
![Login page](docs/login.png)
![Admin dashboard](docs/admin-dashboard.png)
![Member dashboard](docs/member-dashboard.png)
![Proposal approval](docs/approval.png)
```

## Known Limitations and Roadmap

Found by reading the code; this is not a penetration test.

| Issue | Impact | Suggested fix |
| --- | --- | --- |
| `/api/v1/*` routes have no auth | Anyone can create or delete authors (cascading to books) and edit books | Add `isAuthenticated, authorizeRole('admin')` |
| Error handler injects `err.message` into an inline `<script>` | A message containing quotes can break the script or enable XSS | Escape the message or render an EJS error page |
| `req.accepts('html')` is true for `Accept: */*` (Postman default) | API errors return HTML | Handle `/api` errors separately |
| `deleteAuthor` and `updateBookTitle` results are ignored | Non-existent IDs still return "success" | Return 404 when `affectedRows` is 0 |
| `migrate.js` drops tables without confirmation | Data loss on re-run | Add a confirmation or flag; separate migration from seeding |
| Default session cookie settings, in-memory store | Sessions lost on restart; no `httpOnly`/`sameSite`/`secure` hardening | Set cookie options; use Redis or another store in production |
| No CSRF tokens; logout is a GET | CSRF risk | Add CSRF tokens; make logout a POST |
| `DB_PORT` is not used by the code | Non-default MySQL ports fail | Pass `port: process.env.DB_PORT` to the pool and migration |
| No UI for managing authors | Authors only via API or SQL | Add an admin author form |
| Seeded admin has a known password | Unsafe if deployed as is | Read the admin password from `.env` |

## Lab Assignments

- **Assignment 1: SQL injection and parameterized queries.** String concatenation such as `"... WHERE title = '" + input + "'"` lets the input `' OR '1'='1` turn the condition into always-true and return every row. The fix is `pool.execute('SELECT * FROM books WHERE title = ?', [input])`, which sends the SQL and the value separately so the input is treated as data only.
- **Assignment 2: approve or reject proposals.** Implemented across five layers: `updateRequestStatusSchema` (status limited to `approved` or `rejected`), `RequestService.updateStatus`, `RequestController.updateStatus`, the admin-only route `POST /requests/:id/status`, and the Approve/Reject buttons in `dashboard.ejs`.

## License

For educational use as part of a web programming lab. Add a license of your choice if you publish it.
