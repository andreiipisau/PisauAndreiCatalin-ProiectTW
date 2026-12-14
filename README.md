# SwiftFixIT

Platformă online pentru gestionarea tichetelor de mentenanță și reparații IT.

## Data model

| Field | Type | Notes |
|---|---|---|
| Problemă / Echipament (`titlu`) | text | required, max 100 chars |
| Rezolvat (`rezolvat`) | boolean | toggled from the list, default false |
| Tip serviciu (`eticheta`) | fixed values | hardware, software, retea |
| Categorie Echipament | relation | PC, Laptop, Server, Periferice |
| Client | relation | the owner of the ticket (from week 11) |

Sample data used across all stages:

1. Înlocuire display laptop Dell — activ (Deschis), hardware
2. Instalare Windows 11 — finalizat (Rezolvat), software
3. Configurare router Wi-Fi — activ (Deschis), retea

## AI usage

| Tool | Used for |
|---|---|
| Gemini / ChatGPT | Generarea și adaptarea codului HTML, CSS, JavaScript, React și a documentației conform temei SwiftFixIT. |

Details per stage:

- Stage 1: Generarea codului HTML, CSS și a jurnalului AI. Vezi folderul `ai-log/`.
- Stage 2: Generarea codului JavaScript cu logică imutabilă (`tichete.js`) și teste în consolă. Vezi folderul `ai-log/`.
- Stage 3: Inițializarea proiectului React cu Vite, reutilizarea stilurilor din Stage 1 și integrarea datelor din Stage 2 în componenta principală. Vezi folderul `ai-log/`.
- Stage 4: Extragerea interfeței în componente React (`TichetCard`, `TichetList`) și randarea dinamică a datelor. Vezi folderul `ai-log/`.
- Stage 5: Implementarea state-ului local în React (`useState`), funcții imutabile pentru comutare/ștergere și buton de Dark/Light mode. Vezi folderul `ai-log/`.
- Stage 6: Mutarea datelor în `db.json` cu `json-server`, încărcarea prin `fetch` și `useEffect`, tratarea stărilor de loading și eroare. Vezi folderul `ai-log/`.
- Stage 7: Adăugarea formularului controlat cu validare (`TichetForm`), salvarea operațiilor CRUD (`POST`, `PATCH`, `DELETE`) în API și configurarea `tw.json` + `data-testid`. Vezi folderul `ai-log/`.
- Stage 9: Backend propriu în Node.js și Express (validare pe server, CORS, coduri HTTP). Vezi folderul `ai-log/`.
- Stage 10: Claude Code — MariaDB în Docker, schema cu chei străine, interogări parametrizate cu JOIN, editare din pagina de detaliu. Vezi `ai-log/etapa-10.md`.
- Stage 11: Claude Code — înregistrare și autentificare cu bcrypt și JWT, rute protejate, date separate pe utilizatori. Vezi `ai-log/etapa-11.md`.
- Stage 12: Claude — containerizarea întregii aplicații cu Docker Compose (Dockerfile pentru backend, build în doi pași cu nginx pentru frontend). Vezi `ai-log/etapa-12.md`.

## Stage 10: MariaDB and full CRUD

MariaDB runs in Docker. Data lives in three tables (`users`, `categorii`, `tichete`), with
foreign keys, parameterized queries and a JOIN that brings the equipment category name with
every ticket. Editing is done on the detail page.

```bash
cp .env.example .env
docker compose up -d
```

| Element | SwiftFixIT |
|---|---|
| entity table | `tichete` |
| second table | `categorii` (PC, Laptop, Server, Periferice) |
| ENUM column | `eticheta` (`hardware`, `software`, `retea`) |
| BOOLEAN column | `rezolvat` |
| route for the second table | `/categorii` |

## Stage 11: authentication

Register and login with hashed passwords and JWT. Every ticket belongs to a
user, and the user id always comes from the token, never from the request
body. Demo accounts: marina@swiftfixit.local and bogdan@swiftfixit.local,
password parola123.

## Stage 12: Docker Compose

The whole app runs with one command: nginx serves the built frontend,
Node runs the API, MariaDB keeps the data.

    cp .env.example .env
    docker compose up --build

App: http://localhost:8080 · API: http://localhost:3001

## How to run

```bash
# whole app in Docker (Docker Desktop must be running)
cp .env.example .env          # then change the passwords and JWT_SECRET
                              # JWT_SECRET: node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
docker compose up --build     # app: http://localhost:8080, API: http://localhost:3001
docker compose down           # stop, keep the data
docker compose down -v        # stop and reset the database to the test data
```

For development with hot reload, run backend and frontend with npm:

```bash
# backend (terminal 1)
cd backend
cp .env.example .env          # DB_HOST=localhost; the DB port must be published in docker-compose.yml
npm install
npm start                     # API on http://localhost:3001

# frontend (terminal 2)
cd frontend
cp .env.example .env
npm install
npm run dev                   # http://localhost:5173
```

## Status

- [x] Stage 7: form and validation
- [x] Stage 8: routing and detail page
- [x] Stage 9: own backend with Express
- [x] Stage 10: MariaDB and full CRUD
- [x] Stage 11: authentication with JWT
- [x] Stage 12: Docker Compose
- [ ] Stage 13: final presentation

## Stage 10 checklist

| ID | Requirement | Where (permalink) | How to check |
|---|---|---|---|
| S10-R1 | three tables with primary and foreign keys | [database/schema.sql#L18-L45](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/91fb4b59200569bedcb411dc69ef38602d327b6c/database/schema.sql#L18-L45) | read |
| S10-R2 | data survives server and container restart | [docker-compose.yml#L19](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/91fb4b59200569bedcb411dc69ef38602d327b6c/docker-compose.yml#L19) (volume `db_data`) | restart, refresh |
| S10-R3 | list shows the category name via JOIN | [backend/src/routes/tichete.js#L11-L16](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/91fb4b59200569bedcb411dc69ef38602d327b6c/backend/src/routes/tichete.js#L11-L16) (`SELECT_TICHET`) | open the list |
| S10-R4 | add, edit, toggle, delete from the UI | [frontend/src/pages/TichetDetaliuPage.jsx#L39-L53](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/91fb4b59200569bedcb411dc69ef38602d327b6c/frontend/src/pages/TichetDetaliuPage.jsx#L39-L53), [#L124-L131](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/91fb4b59200569bedcb411dc69ef38602d327b6c/frontend/src/pages/TichetDetaliuPage.jsx#L124-L131) | try each |
| S10-R5 | no SQL built from client values | [backend/src/routes/tichete.js](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/91fb4b59200569bedcb411dc69ef38602d327b6c/backend/src/routes/tichete.js) (all queries use `?`) | search for `${` in queries |
| S10-R6 | `.env` not on GitHub, app user is not root | [.gitignore](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/91fb4b59200569bedcb411dc69ef38602d327b6c/.gitignore), [backend/.env.example](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/91fb4b59200569bedcb411dc69ef38602d327b6c/backend/.env.example) | repo file list |
| S10-R7 | compose up starts the DB, down -v resets it | [docker-compose.yml](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/91fb4b59200569bedcb411dc69ef38602d327b6c/docker-compose.yml) | run both |
| S10-R8 | README Stage 10 section + AI log | [README.md](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/91fb4b59200569bedcb411dc69ef38602d327b6c/README.md), `ai-log/etapa-10.md` | read |
| S10-R9 | commit "Stage 10" pushed | [91fb4b5](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/commit/91fb4b59200569bedcb411dc69ef38602d327b6c) | commit history |

## Stage 11 checklist

| ID | Requirement | Where (permalink) | How to check |
|---|---|---|---|
| S11-R1 | register creates an account; password stored only as a bcrypt hash | [backend/src/routes/auth.js#L27-L54](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/5c6eaaf76d6c3a6e7d8af880e168a1b8883ab389/backend/src/routes/auth.js#L27-L54) | `SELECT parola_hash FROM users` |
| S11-R2 | wrong login returns 401 with a message that does not say what was wrong | [backend/src/routes/auth.js#L57-L73](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/5c6eaaf76d6c3a6e7d8af880e168a1b8883ab389/backend/src/routes/auth.js#L57-L73) | wrong password, unknown email |
| S11-R3 | protected route returns 401 without token | [backend/src/app.js#L20](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/5c6eaaf76d6c3a6e7d8af880e168a1b8883ab389/backend/src/app.js#L20), [backend/src/middleware/auth.js](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/5c6eaaf76d6c3a6e7d8af880e168a1b8883ab389/backend/src/middleware/auth.js) | curl without header |
| S11-R4 | two users see different lists | [backend/src/routes/tichete.js](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/5c6eaaf76d6c3a6e7d8af880e168a1b8883ab389/backend/src/routes/tichete.js) (`req.user.id`) | log in as Marina, then Bogdan |
| S11-R5 | another user's item gives 404 on read, update and delete | [backend/src/routes/tichete.js#L32-L44](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/5c6eaaf76d6c3a6e7d8af880e168a1b8883ab389/backend/src/routes/tichete.js#L32-L44) (`loadTichet`) | curl with Marina's token on Bogdan's id |
| S11-R6 | user_id comes only from req.user.id | [backend/src/routes/tichete.js](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/5c6eaaf76d6c3a6e7d8af880e168a1b8883ab389/backend/src/routes/tichete.js) | search for `DEMO_USER_ID`, `req.body.user_id` |
| S11-R7 | refresh keeps the session, logout closes it | [frontend/src/auth/AuthContext.jsx#L11-L25](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/5c6eaaf76d6c3a6e7d8af880e168a1b8883ab389/frontend/src/auth/AuthContext.jsx#L11-L25) | refresh, then Ieșire |
| S11-R8 | README Stage 11 section + AI log | [README.md](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/5c6eaaf76d6c3a6e7d8af880e168a1b8883ab389/README.md), `ai-log/etapa-11.md` | read |
| S11-R9 | commit "Stage 11" pushed | [5c6eaaf](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/commit/5c6eaaf76d6c3a6e7d8af880e168a1b8883ab389) | commit history |

## Stage 12 checklist

| ID | Requirement | Where (permalink) | How to check |
|---|---|---|---|
| S12-R1 | on a clean clone, compose up --build starts all three services | [docker-compose.yml](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/6d7697c9fea0fe556ef2dabe7ea0c62163786024/docker-compose.yml), [backend/Dockerfile](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/6d7697c9fea0fe556ef2dabe7ea0c62163786024/backend/Dockerfile), [frontend/Dockerfile](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/6d7697c9fea0fe556ef2dabe7ea0c62163786024/frontend/Dockerfile) | clone, `cp .env.example .env`, up |
| S12-R2 | app opens on 8080 and login works | [docker-compose.yml#L32](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/6d7697c9fea0fe556ef2dabe7ea0c62163786024/docker-compose.yml#L32) (`CORS_ORIGIN`), [#L51](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/6d7697c9fea0fe556ef2dabe7ea0c62163786024/docker-compose.yml#L51) (`VITE_API_URL`) | open localhost:8080 |
| S12-R3 | refresh on a detail page is not a 404 | [frontend/nginx.conf#L9](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/6d7697c9fea0fe556ef2dabe7ea0c62163786024/frontend/nginx.conf#L9) (`try_files`) | refresh /tichete/1 |
| S12-R4 | data survives compose down + up | [docker-compose.yml#L16](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/6d7697c9fea0fe556ef2dabe7ea0c62163786024/docker-compose.yml#L16) (`db_data`) | down, up, check |
| S12-R5 | `.env.example` in the repo, `.env` not | [.env.example](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/6d7697c9fea0fe556ef2dabe7ea0c62163786024/.env.example), [.gitignore](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/6d7697c9fea0fe556ef2dabe7ea0c62163786024/.gitignore) | repo file list |
| S12-R6 | package-lock.json committed for both projects | [backend/package-lock.json](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/6d7697c9fea0fe556ef2dabe7ea0c62163786024/backend/package-lock.json), [frontend/package-lock.json](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/6d7697c9fea0fe556ef2dabe7ea0c62163786024/frontend/package-lock.json) | repo file list |
| S12-R7 | README Stage 12 section + AI log | [README.md](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/6d7697c9fea0fe556ef2dabe7ea0c62163786024/README.md), [ai-log/etapa-12.md](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/blob/6d7697c9fea0fe556ef2dabe7ea0c62163786024/ai-log/etapa-12.md) | read |
| S12-R8 | commit "Stage 12" pushed | [6d7697c](https://github.com/andreiipisau/PisauAndreiCatalin-ProiectTW/commit/6d7697c9fea0fe556ef2dabe7ea0c62163786024) | commit history |
