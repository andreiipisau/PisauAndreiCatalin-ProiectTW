# Stage 12: AI log

## Tools
- Claude

## Conversations
- (Containerizing the whole SwiftFixIT app with Docker Compose: backend, frontend with nginx, MariaDB)

## Key requests

### 1. Backend ready for the container
- Asked: Make the backend wait for the database instead of exiting at the first connection error.
- Got: `asteaptaDb()` in `backend/src/server.js` (10 retries, 3 s apart), plus `backend/Dockerfile` (node:22-alpine, `npm ci --omit=dev`, runs as user `node`) and `backend/.dockerignore`.
- Changed or rejected: Kept the `err.message || err.code` fallback from Stage 10, because mysql2 gives no message on ECONNREFUSED.

### 2. Frontend image with nginx
- Asked: Multi-stage Dockerfile for the React app and an nginx config that works with React Router.
- Got: `frontend/Dockerfile` (build with Node, serve `dist` with nginx:1.27-alpine), `frontend/nginx.conf` with `try_files $uri $uri/ /index.html`, `frontend/.dockerignore`.
- Changed or rejected: `VITE_API_URL` is a build argument (`http://localhost:3001`), not `http://backend:3001`, because the browser makes the requests.

### 3. Compose with three services
- Asked: Extend `docker-compose.yml` from Stage 10 with backend and frontend.
- Got: services `db`, `backend`, `frontend`; backend uses `DB_HOST: db`, `CORS_ORIGIN` on port 8080 and starts after the DB healthcheck; secrets are required with `${VAR:?message}`; the DB port is no longer published.
- Changed or rejected: Kept the database name `swiftfixit` in `.env.example` and `schema.sql`; removed `DB_PORT` from `.env.example` since it is not used anymore.

## What I learned / what did not work
Inside the compose network a service is reached by its name (`db`), but the React code runs in the browser, so it must use `localhost`. Vite variables are fixed at build time, so the API address is an `ARG`. Without `try_files`, nginx returns its own 404 when refreshing `/tichete/1`.
