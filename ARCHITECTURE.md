# Backend Architecture

Companion to `../claude-control/CLAUDE.md` (the build spec). This file defines the *contract* for each folder — what goes where, and how a request flows through the system — so every module is implemented consistently.

## Request flow

```
routes/  →  middleware/ (shared: auth, role guard)  →  validators/  →  services/  →  model.ts  →  MongoDB
```

`routes/` never contains business logic. `services/` never touches `req`/`res` directly. `model.ts` never contains business logic — schema + indexes only.

## Module map

Each module owns exactly one entity's model. Other modules import that model directly (no cross-module service calls needed for simple reads).

| Module | Owns model | Responsible for |
|---|---|---|
| `users` | `User` | register, login, `GET /users/me`, `GET /users/:id/posts` (aggregation, imports `Post` model) |
| `notes` | `Note` | notes CRUD, ownership-scoped to the logged-in user |
| `posts` | `Post` | public posts list + create |
| `admin` | *(none — imports `User`, `Note`)* | admin user management, all-notes view + search + edit/delete, `GET /users/:id/notes`, `users/by-interest` aggregation |

## Folder contracts (per module)

- **`routes/`** — Express `Router()`. Wires path + HTTP method + shared middleware (`authenticate`, `authorize`) + validator + service call. One file: `routes/index.ts`.
- **`validators/`** — plain TypeScript request validation functions (no added dependency — stack stays Express/Mongoose/JWT/bcrypt only). Each validator takes `unknown` (the raw `req.body`), narrows it, and returns a typed input object; throws a `ValidationError` (from `src/errors/`) on bad input. Routes call it before the service. File: `validators/index.ts`.
- **`services/`** — business logic + DB calls via `model.ts`. Receives plain typed arguments (not `req`), returns plain typed data or throws a typed error (`NotFoundError`, `ForbiddenError`, etc.). This is where ownership checks happen (fetch the note, compare `ownerId` to the caller) — ownership can't be a generic middleware because it needs the fetched resource. File: `services/index.ts`.
- **`interfaces/`** — real TypeScript `interface`/`type` exports only (no runtime code) documenting shapes: request DTOs (e.g. `CreateNoteInput`), public response shapes (e.g. `PublicNote`). File: `interfaces/index.ts`.
- **`utils/`** — helpers used only within this module. Anything shared across modules (e.g. pagination parsing) belongs in the top-level `src/utils/`, not here.
- **`model.ts`** — Mongoose schema typed against a `Document`-extending interface (e.g. `IUser`), indexes (`schema.index(...)`), and `mongoose.model<I...>(...)` export. Nothing else.

## Shared (top-level) pieces

- **`src/middleware/`** — cross-cutting only: `authenticate.ts` (verifies JWT, sets `req.user`), `authorize(...roles)` (role check), `errorHandler.ts` (centralized — catches thrown errors, maps to HTTP status + `{ error: message }`), `notFound.ts` (404 fallback).
- **`src/errors/`** — typed error classes: `AppError` (base, carries `statusCode`), `ValidationError` (400), `UnauthorizedError` (401), `ForbiddenError` (403), `NotFoundError` (404). Services/validators throw these; `errorHandler.ts` is the only place that inspects `statusCode` and writes the response.
- **`src/utils/`** — shared helpers, notably `parsePagination(query)` → `{ page, limit, skip }`, validating and capping `limit` at 100.
- **`src/logger/`** — one small logger (`info`, `error`) wrapping `console`, used by services/middleware for consistent log lines. Not a third-party dependency.
- **`src/db/`** — MongoDB connection setup (`connectDb()` called from `server.ts`), reads `MONGODB_URI` from `src/config/`.
- **`src/config/`** — centralizes reading `process.env` (`PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `NODE_ENV`) into one typed, exported object, so nothing else calls `process.env` directly.
- **`src/interfaces/`** — top-level shared types: `express.d.ts` (augments Express's `Request.user`), `pagination.ts` (`PaginationQuery`, `PaginationMeta`), `jwt.ts` (`JwtPayload`).

## TypeScript conventions

- `tsconfig.json`: `strict: true`, `module: commonjs`, `outDir: dist`, `rootDir: src`.
- `npm run build` compiles to `dist/`; `npm start` runs the compiled output. `npm run dev` runs `src/` directly via `tsx` (no separate compile step, no type-checking at watch time — run `npm run build` or `npm run lint` to type-check).
- Prefer `interface` for object shapes that model an entity/DTO; inline object types are fine for small one-off function params.
- Avoid `any`; use `unknown` at input boundaries (validators) and narrow explicitly.

## Naming convention

- Module folder name = plural feature name: `users`, `notes`, `posts`, `admin`.
- One `index.ts` per subfolder (`routes/index.ts`, `services/index.ts`, etc.) — modules here are small enough (≤5 endpoints) that further file-splitting isn't warranted.
