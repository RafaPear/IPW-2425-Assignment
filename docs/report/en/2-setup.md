# Setup and Installation

Steps assume the teatcher's Elasticsearch instance is available; the demo data seeding runs as a separate npm script.

## Prerequisites
- Node.js 20+ and npm.
- `.env` at repository root (template below).

## Create `.env`
```
# Server
PORT=3000
NODE_ENV=development
SECRET=<session-secret>

# Football Data API (optional for live data)
FOOTBALL_API_KEY=<api.football-data.org token>

# Storage
DATA=db                        # use db for persistent test data
DB_HOST=http://localhost:9200  # teachers Elasticsearch
```

## Install dependencies
```bash
npm install
```

## Seed demo data (separate script)
```bash
npm run createDbData
```
Creates a demo user/group and seeds a few sample players without calling the external API. Defaults: username `demo`, password `demo`, token `demo-token`. Override via `SEED_USERNAME`, `SEED_PASSWORD`, `SEED_TOKEN`, `SEED_GROUP`, `SEED_GROUP_DESC` if needed.

## Run tests
```bash
npm test
```

## Start the application
```bash
npm start
```
Open http://localhost:3000. Log in with the seeded credentials (or the instructor-provided ones). Swagger UI: http://localhost:3000/api-docs.
