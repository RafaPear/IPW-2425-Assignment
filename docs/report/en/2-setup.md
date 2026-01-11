# Setup and Installation

Concise guide to provision the runtime environment.

## Prerequisites
- Node.js 20+ and npm.
- `.env` file in the repository root (template below).
- Optional: Java 17+ to enable persistence with the bundled Elasticsearch 9.2.2 (`DATA=db`).

## Environment configuration
Create `.env` in the project root:

```
# Server
PORT=3000
NODE_ENV=development
SECRET=<session-secret>

# Football Data API
FOOTBALL_API_KEY=<api.football-data.org token>

# Storage
DATA=mem                       # mem (default) or db
DB_HOST=http://localhost:9200   # used only when DATA=db
```

## Install dependencies (one-time)
```bash
npm install
```

## Run in in-memory mode (default)
```bash
npm start
```
Open http://localhost:3000. Register in **Create User** and log in via **Log In**; the session cookie is issued after authentication.

## Run with Elasticsearch persistence (optional)
1) From the repo root, start Elasticsearch and wait 30–60 s for readiness:
```bash
./startdb.sh
```
2) Set `DATA=db` and confirm `DB_HOST` in `.env`, then start the app:
```bash
npm start
```
Indexes `users` and `groups` are created automatically with the expected mappings.

## Post-start checks
- Swagger UI at http://localhost:3000/api-docs.
- Home page at http://localhost:3000/.
- After login, http://localhost:3000/groups lists the authenticated user groups (empty initially). JSON routes under `/api/...` require the session cookie plus `Authorization: Bearer <token>`.
