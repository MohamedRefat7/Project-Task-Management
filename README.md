# ElectroBi Project & Task API

Express.js, MongoDB, Mongoose, and TypeScript REST API for project and task management.

## Features

- JWT authentication with registration and login
- Project CRUD for authenticated users
- Task CRUD under projects
- Task filtering by `status` and `priority`
- Layered architecture: routes -> controllers -> services -> models
- Input validation with `express-validator`
- Password hashing with `bcryptjs`
- Admin / Member role-based access control
- Pagination and sorting on list endpoints
- Jest unit tests
- Docker Compose setup
- Postman API collection
- Migration and seed scripts
- Soft delete for users, projects, and tasks
- Rate limiting on authentication endpoints
- Refresh tokens with hashed token storage
- Centralized JSON request logging
- Configurable request body size limits

## Quick Start

```bash
npm install
copy .env.example .env
npm run dev
```

With Docker:

```bash
docker compose up --build
```

The API runs on `http://localhost:3000`.

## Environment

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/electrobi_tasks
JWT_SECRET=change-me-in-production
JWT_EXPIRES_IN=1d
REFRESH_TOKEN_SECRET=change-me-too-in-production
REFRESH_TOKEN_EXPIRES_IN=7d
REQUEST_BODY_LIMIT=100kb
AUTH_RATE_LIMIT_WINDOW_MS=900000
AUTH_RATE_LIMIT_MAX=20
NODE_ENV=development
```

## Scripts

- `npm run dev` starts the TypeScript dev server.
- `npm run build` compiles to `dist`.
- `npm start` runs the compiled API.
- `npm test` runs Jest tests.
- `npm run lint` runs TypeScript checks.
- `npm run migrate` synchronizes MongoDB indexes.
- `npm run seed` creates an admin, member, sample project, and sample task.

Seeded login credentials:

- Admin: `moahmedrefat@gmail.com` / `123456789mr`
- Member: `Mohamed@gmail.com` / `Password123!`

## API Endpoints

Auth:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh-token`
- `POST /api/auth/logout`

Users:

- `GET /api/users/me`
- `GET /api/users` Admin only, supports `page`, `limit`, `sortBy`, `sortOrder`
- `PATCH /api/users/:id/role` Admin only
- `DELETE /api/users/:id` Admin only

Projects:

- `POST /api/projects`
- `GET /api/projects` supports `page`, `limit`, `sortBy`, `sortOrder`
- `GET /api/projects/:projectId`
- `PATCH /api/projects/:projectId`
- `DELETE /api/projects/:projectId`

Tasks:

- `POST /api/projects/:projectId/tasks`
- `GET /api/projects/:projectId/tasks` supports `page`, `limit`, `sortBy`, `sortOrder`, `status`, `priority`
- `GET /api/projects/:projectId/tasks/:taskId`
- `PATCH /api/projects/:projectId/tasks/:taskId`
- `DELETE /api/projects/:projectId/tasks/:taskId`

The first registered user becomes `Admin`; later registrations default to `Member`. Admins can access all projects and tasks. Members can only access their own projects and tasks under those projects.

Delete endpoints perform soft deletes by setting `isDeleted` and `deletedAt`. Deleted records are excluded from normal list, get, update, and login flows.

Project statuses: `Active`, `Completed`, `Archived`.

Task statuses: `Pending`, `In Progress`, `Done`.

Task priorities: `Low`, `Medium`, `High`.

Import `postman/ElectroBi API.postman_collection.json` into Postman for request examples.

Use the `token` / `accessToken` value in the `Authorization: Bearer {{token}}` header. Store the returned `refreshToken` in the Postman `refreshToken` collection variable to call refresh and logout.
