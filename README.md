# Secure Notes — Backend

Express + MongoDB/Mongoose REST API, written in TypeScript, with JWT auth and role-based access control. See `ARCHITECTURE.md` for the per-module folder contract.

## Setup

```bash
cp .env.example .env   # fill in MONGODB_URI and a real JWT_SECRET
npm install
npm run dev              # tsx watch, runs src/ directly, http://localhost:5000
# or, compiled:
npm run build             # tsc -> dist/
npm start                  # node dist/server.js
```

`npm run dev` does not type-check (tsx only transpiles). Run `npm run build` or `npm run lint` before committing to catch type errors.

## Environment variables

| Variable | Purpose |
|---|---|
| `PORT` | port to listen on (defaults to 5000) |
| `MONGODB_URI` | MongoDB connection string (local or Atlas) |
| `JWT_SECRET` | signing secret for access tokens — use a long random string |
| `JWT_EXPIRES_IN` | token lifetime, e.g. `1d` |
| `CLIENT_URL` | frontend origin, used for CORS |
| `NODE_ENV` | `development` / `production` |

## Creating the first admin

There is no public "become admin" endpoint by design. After registering a normal account, promote it directly in MongoDB:

```js
// mongosh
use secure-notes
db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```

Once you have one admin, further admins can be created via `POST /api/admin/users` with `role: "admin"`.

## Endpoints

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/api/auth/register` | none | creates a `user`-role account |
| POST | `/api/auth/login` | none | returns `{ token, user }` |
| GET | `/api/users/me` | any logged-in user | |
| GET | `/api/users/:id/posts` | any logged-in user | aggregation, paginated |
| GET | `/api/notes` | any logged-in user | own notes only, paginated |
| POST | `/api/notes` | any logged-in user | |
| GET/PATCH/DELETE | `/api/notes/:id` | owner only | |
| GET | `/api/posts` | none | public, paginated |
| POST | `/api/posts` | any logged-in user | |
| GET/POST | `/api/admin/users` | admin | paginated |
| PATCH/DELETE | `/api/admin/users/:id` | admin | |
| GET | `/api/admin/notes` | admin | all users' notes, paginated |
| GET | `/api/admin/users/by-interest` | admin | aggregation, paginated |
| GET | `/health` | none | |

All list endpoints accept `page` (default 1) and `limit` (default 10, capped at 100), and return a `meta: { page, limit, total, totalPages }` object.

## Indexing rationale

- `User.email` — unique index, since login/register look users up by email and email must be unique.
- `User.interests` — supports the `$unwind`/`$group` aggregation behind `by-interest` and any interest-based lookup.
- `Note.{ownerId, _id}` (compound, `_id` descending) — every notes list query filters by `ownerId` and sorts newest-first by `_id`; this index serves both in one pass without a separate sort step.
- `Post.authorId` — supports `GET /api/users/:id/posts`'s `$lookup` join and any author-scoped query.
- No manual `_id` index (MongoDB creates it automatically). No `createdAt` index — generic paginated admin lists intentionally sort by `_id` instead, which is already indexed as part of the compound/default indexes above.

## API examples

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Ada","email":"ada@example.com","password":"password123"}'

curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ada@example.com","password":"password123"}'

curl http://localhost:5000/api/notes?page=1&limit=10 \
  -H "Authorization: Bearer <token>"

curl -X POST http://localhost:5000/api/notes \
  -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
  -d '{"title":"Shopping list","content":"milk, eggs"}'
```

## Deploying to Render

1. Push this folder to its own GitHub repository.
2. Render → New → Web Service → connect the repo.
3. Build command: `npm install && npm run build`. Start command: `npm start`.
4. Add environment variables (`MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `NODE_ENV=production`) in the Render dashboard — never commit them.
5. Use a MongoDB Atlas connection string for `MONGODB_URI` (Render's network needs an Atlas IP allowlist entry for `0.0.0.0/0` or Render's egress IPs).
6. Once deployed, set the frontend's `NEXT_PUBLIC_API_URL` to this service's Render URL.
