# Task Management Application

A compact full-stack task manager built as a seven-day assessment project. Registered users manage only their own tasks; administrators can view all tasks.

## Stack and architecture

- React, TypeScript, React Router, Axios, and plain CSS in `client/`
- Node.js, Express, TypeScript, Zod, Mongoose, bcrypt, and JWT in `server/`
- MongoDB, Docker, and Docker Compose
- Jest, Supertest, and `mongodb-memory-server` for backend integration tests

The backend is separated into routes, controllers, services, models, middleware, validators, and utilities. The browser receives a JWT exclusively through an HTTP-only cookie. The backend, not the UI, validates every protected request and task ownership check.

## Prerequisites

For Docker: Docker Desktop with Compose. For local development: Node.js 22+, npm, and MongoDB 8+.

## Run with Docker

1. Copy `.env.example` to `.env` and replace `JWT_SECRET` with a long random value.
2. Run `docker compose up --build`.
3. Open `http://localhost:3000`.

MongoDB data is persisted in the `mongo_data` named volume. The frontend container proxies `/api` requests to the backend, so browser requests remain same-origin.
Compose deliberately runs the server in development mode because it is served over local HTTP; a deployed HTTPS environment should set `NODE_ENV=production` to enable secure cookies.

## Run locally

Create `server/.env` from the root `.env.example` values, set `MONGO_URI=mongodb://localhost:27017/task-management`, then run in separate terminals:

```sh
cd server && npm install && npm run dev
cd client && npm install && npm run dev
```

The Vite development server proxies API requests to `http://localhost:4000`.

## Environment variables

| Name                                          | Purpose                          |
| --------------------------------------------- | -------------------------------- |
| `MONGO_URI`                                   | MongoDB connection string        |
| `JWT_SECRET`                                  | Long, private JWT signing secret |
| `JWT_EXPIRES_IN`                              | JWT lifetime, e.g. `1d`          |
| `SERVER_PORT` / `CLIENT_PORT`                 | Local service ports              |
| `CLIENT_ORIGIN`                               | Allowed local browser origin     |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Seed-admin account values        |

## Demo administrator

For local development, load the environment variables and run `cd server && npm run seed:admin`. It is idempotent and creates or updates the configured admin. Public registration always assigns the `user` role.

## API

All payloads are JSON. Success responses use `{ "data": ... }`; failures use `{ "error": { "message": ... } }`.

| Method             | Endpoint             | Access                              |
| ------------------ | -------------------- | ----------------------------------- |
| POST               | `/api/auth/register` | Public                              |
| POST               | `/api/auth/login`    | Public                              |
| POST               | `/api/auth/logout`   | Public                              |
| GET                | `/api/auth/me`       | Authenticated                       |
| GET / POST         | `/api/tasks`         | Authenticated owner                 |
| GET / PUT / DELETE | `/api/tasks/:id`     | Authenticated owner; admin may read |
| GET                | `/api/admin/tasks`   | Admin only                          |

`GET /api/tasks` and `GET /api/admin/tasks` accept optional `status`, `page`, and `limit` query parameters. Valid status values are `pending`, `in_progress`, and `completed`; priority values are `low`, `medium`, and `high`.

## Tests

```sh
cd server
npm install
npm test
```

The tests start their own in-memory MongoDB and cover registration, invalid credentials, private endpoint protection, task CRUD, task filtering, cross-user access denial, and admin-only access.

## Formatting

Install the root development dependencies once, then run Prettier across the repository:

```sh
npm install
npm run format
```

Use `npm run format:check` to verify formatting without changing files. In VS Code, formatting
runs on save when the Prettier extension is installed.

## Security decisions and assumptions

- Passwords are bcrypt-hashed and never returned from the API.
- JWT cookies are HTTP-only and `sameSite=lax`; `secure` is enabled when `NODE_ENV=production`, which requires HTTPS in a deployed environment.
- IDs supplied in task request bodies are ignored: ownership always comes from the authenticated token.
- Task due dates were deliberately excluded because the agreed task model excludes that field.
- The UI route guard improves navigation, but every authorization boundary is independently enforced by Express middleware and service checks.
