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

## How to run

```bash
# 1. database (from the repository root, Docker Desktop must be running)
cp .env.example .env          # then change the passwords
docker compose up -d          # reset to the test data: docker compose down -v, then up -d

# 2. backend (terminal 1)
cd backend
cp .env.example .env          # DB_USER / DB_PASSWORD / DB_NAME / DB_PORT must match the root .env
npm install
npm start                     # API on http://localhost:3001

# 3. frontend (terminal 2)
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
- [ ] Stage 11: authentication with JWT
