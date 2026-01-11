# Setup and Installation

## Prerequisites
- Node.js 20+ and npm
- `.env` file in the repository root (values below)
- Optional: Java 17+ if you want persistence with the bundled Elasticsearch 9.2.2 (`DATA=db`).

## Configure environment
Create `.env` in the project root:

```
# Server
PORT=3000
NODE_ENV=development
SECRET=<session-secret>

# Football Data API
FOOTBALL_API_KEY=<api.football-data.org token>

# Storage
DATA=mem                  # mem (default) or db
DB_HOST=http://localhost:9200  # required only when DATA=db
```

## Install dependencies
```bash
npm install
```

## Run with in-memory storage (default)
```bash
npm start
```
Then open http://localhost:3000. Use **Log In** to authenticate or **Create User** to register; a session cookie is issued after login.

## Run with Elasticsearch persistence (optional)
1) Start Elasticsearch from the repo root (wait 30–60s for it to be ready):
```bash
./startdb.sh
```
2) Set `DATA=db` and `DB_HOST` in `.env` (or as env vars) and start the app:
```bash
npm start
```
Indexes `users` and `groups` are created automatically with the expected mappings.

## Quick checks after startup
- Swagger UI is available at http://localhost:3000/api-docs.
- UI home page loads at http://localhost:3000/.
- After logging in, http://localhost:3000/groups shows your groups (empty on first run). JSON calls under `/api/...` require both the session cookie and `Authorization: Bearer <token>`.
