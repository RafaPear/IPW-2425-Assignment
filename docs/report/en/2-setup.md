# Setup and Installation

These steps assume the instructor-provided Elasticsearch instance is available. Demo data seeding runs via a separate
npm script.

## Prerequisites

- Node.js 20+ and npm.
- `.env` at the repository root (template below).

## Create `.env`

```
# Server
PORT=3000
NODE_ENV=development

# Football Data API (optional for live data)
FOOTBALL_API_KEY=<api.football-data.org token>

# Storage
# Default: in-memory (no persistence)
DATA=mem
# To enable persistence with Elasticsearch, set:
# DATA=db
DB_HOST=http://localhost:9200  # instructor-provided Elasticsearch
```

## Install dependencies

```bash
npm install
```

## Seed demo data (separate script)

```bash
npm run createDbData
```

Creates a demo user/group and seeds sample players without calling the external API. Defaults: username `demo`, password
`demo`, token `demo-token`. Override via `SEED_USERNAME`, `SEED_PASSWORD`, `SEED_TOKEN`, `SEED_GROUP`, `SEED_GROUP_DESC`
if needed.

## Run tests

```bash
npm test
```

## Start the application

```bash
npm start
```

Open http://localhost:3000. Log in with the seeded credentials (or instructor-provided ones). Swagger
UI: http://localhost:3000/api-docs.
