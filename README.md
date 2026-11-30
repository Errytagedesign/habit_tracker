# Habit Tracker API

A learning project for backend development with **NestJS**, **PostgreSQL**, and **TypeORM**.

The goal is to build a working habit tracker API from scratch — habits, daily logs, streaks,
and the supporting pieces (validation, error handling, stats) that turn a tutorial project into
something you could actually deploy.

## Stack

| Piece     | Choice         |
| --------- | -------------- |
| Runtime   | Node.js        |
| Framework | NestJS         |
| Database  | PostgreSQL     |
| ORM       | TypeORM        |
| Auth      | JWT + Passport |
| Config    | @nestjs/config |
| Dev       | Nest CLI       |

## Getting started

```bash
npm install
npm run start:dev
```

## Features

- **Auth** — register/login with hashed passwords, JWT access tokens via Passport, route guards
- **Habits CRUD** — create, list, update, archive (soft delete) habits owned by a user
- **Habit logs** — record a completion for a habit on a given day, custom queries beyond basic CRUD
- **Streaks & stats** — current streak, longest streak, and completion-rate endpoints derived from logs
- **Validation & error handling** — DTOs with `ValidationPipe`, consistent 4xx error responses
- **Migrations** — versioned schema changes with TypeORM, no `synchronize: true` in production
- **Tests** — unit tests per service/controller plus e2e coverage of the main flows
- **Deploy** — containerized/hosted on Railway or Render, backed by a Neon Postgres database

## Milestones

### Milestone 1 — Auth

Stand up registration and login so every later resource can be scoped to a user.

- [✔️] User entity (email, hashed password, timestamps)
- [✔️] `POST /auth/register` — create a user, hash the password
- [✔️] `POST /auth/login` — verify credentials, issue a JWT
- [✔️] Passport JWT strategy + guard to protect routes
- [✔️] `GET /auth/me` (or similar) to confirm the guard works
- [✔️] Return correct status codes: 201 created, 200 ok, 401 unauthorized

You'll learn: Passport strategies, JWT issuing/verification, guards, password hashing (bcrypt/argon2),
request-scoped user context.

### Milestone 2 — CRUD on a single resource

Get `Habit` working end to end, owned by the authenticated user. This is where the NestJS request
lifecycle clicks: how a URL becomes a route, how a route reaches a controller, and how a controller
talks to a service which talks to the database.

- [ ] Finish the Habit entity (name, description, frequency, timestamps, owner relation)
- [ ] Generate the module: `nest g module habits`
- [ ] Generate the controller: `nest g controller habits`
- [ ] Generate the service: `nest g service habits`
- [ ] `POST /habits` — create a habit (reading from a `CreateHabitDto`)
- [ ] `GET /habits` — list the current user's habits
- [ ] `GET /habits/:id` — get one habit
- [ ] `PATCH /habits/:id` — update a habit
- [ ] `DELETE /habits/:id` — delete (soft delete via `archivedAt`)
- [ ] Return correct status codes: 201 created, 200 ok, 404 not found, 400 bad request
- [ ] Test every route in Postman / Thunder Client / curl

You'll learn: modules, controllers, services, dependency injection, DTOs, `ValidationPipe`,
TypeORM's Repository, `save`, `find`, `findOne`, `update`, `remove`, HTTP status codes.

### Milestone 3 — Logs

Add the entity that actually drives streaks: one log per habit per day.

- [ ] HabitLog entity (habit relation, date, timestamps, unique on habit + date)
- [ ] `POST /habits/:id/logs` — log a completion for a day
- [ ] `GET /habits/:id/logs` — list logs for a habit (optionally by date range)
- [ ] `DELETE /habits/:id/logs/:logId` — undo a log
- [ ] Reject duplicate logs for the same habit/day (400 or 409)

You'll learn: entity relations (`@ManyToOne`/`@OneToMany`), unique constraints, query params for
filtering/date ranges.

### Milestone 4 — Streaks & stats

Turn raw logs into the numbers that make this more than CRUD.

- [ ] `GET /habits/:id/stats` — current streak, longest streak, completion rate
- [ ] Streak calculation handles gaps and timezones sanely
- [ ] Custom repository query (or query builder) instead of loading everything into memory
- [ ] Cache or memoize if recomputation becomes expensive (optional)

You'll learn: TypeORM query builder, custom repository methods, date/time edge cases, turning
business logic into testable service methods.

### Milestone 5 — Tests

Lock in behavior before refactoring or deploying.

- [ ] Unit tests for habits, logs, and stats services (streak edge cases especially)
- [ ] Controller tests with mocked services
- [ ] e2e tests covering register → login → create habit → log → stats
- [ ] Test database setup that's isolated from dev data

You'll learn: `@nestjs/testing`, mocking providers/guards, Supertest against a real app instance,
test database strategy.

### Milestone 6 — Deploy

Ship it somewhere real.

- [ ] Migrations run automatically on deploy (no `synchronize: true`)
- [ ] Environment config via `@nestjs/config`, secrets not committed
- [ ] Neon Postgres as the hosted database
- [ ] App deployed to Railway or Render
- [ ] Health check endpoint wired up for the platform

You'll learn: environment-based config, migration workflows, basic deployment/hosting concerns.
