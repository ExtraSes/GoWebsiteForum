# GoWebsiteForum

Template: Go Fiber backend + React (Vite) frontend with Tailwind CSS and Radix UI.

## Structure
- `server/` - Go Fiber server, serves API and static files from `web/dist`
- `web/` - Frontend (Vite + React + TypeScript + Tailwind + Radix UI)

## Requirements
- Go 1.21+
- Node.js 18+

## Dev setup

Frontend:
```bash
cd web
npm install
npm run dev
```
Open `http://localhost:5173`.

Backend:
```bash
cd server
# one-time init (if go.mod is not created yet)
# go mod init server
# go get github.com/gofiber/fiber/v2
# go get github.com/andybalholm/brotli

go run .
```
Backend listens on `http://localhost:8080`. Frontend proxies `/api/*` to it in dev.

## Production
```bash
# build frontend
cd web
npm run build

# run backend (serves web/dist)
cd ../server
# go build -o app
# ./app   # on Windows: .\\app.exe
```

## Notes
- `GET /api/health` healthcheck
- SPA fallback is configured: non-`/api` routes serve `index.html`

## Database (PostgreSQL)

- By default server connects to PostgreSQL using env `DATABASE_URL` or
  `PGHOST` (default 127.0.0.1), `PGPORT` (default 5430), `PGUSER` (default postgres_user),
  `PGPASSWORD` (default postgres_password), `PGDATABASE` (default postgres_db).

- Seeding initial data:
```bash
# From repo root
docker cp server/seeds/seed.sql tg_bot_forum-postgres-1:/seed.sql
docker exec -i tg_bot_forum-postgres-1 psql -U postgres_user -d postgres_db -f /seed.sql
```

- After seeding, the API `/api/libraries?lang=go` will read categories and libraries from DB.
