# FOCCACIA - Project Overview

## What FOCCACIA does
- Browse competitions and teams from api.football-data.org.
- Create "Best XI" groups tied to a competition and season, then add or remove players from those rosters.
- Register/login with username and password (sessions via Passport) and manage your own token-protected API calls.
- Expose a small REST API plus a server-rendered UI.

## Tech stack
- Node.js (ES modules) with Express 5 and Handlebars views.
- Authentication with passport-local sessions and bearer-token checks for user-owned APIs.
- Data providers: in-memory store (default) or Elasticsearch 9.2 for persistence.
- External integration: api.football-data.org (12 requests/minute, cached in memory).

## Repository map
- [src/main/foccacia-server.mjs](src/main/foccacia-server.mjs): entry point, selects data provider, wires routers, logging, and swagger.
- [src/main/Services/foccacia-logic.mjs](src/main/Services/foccacia-logic.mjs): business rules and validation.
- [src/main/Data](src/main/Data): in-memory data store, Elasticsearch-backed store, and football API client.
- [src/main/web](src/main/web): API controllers, UI handlers, auth config, and Express routers.
- [views](views): Handlebars templates; [public](public): static assets.
- [src/test](src/test): Mocha/Sinon/Chai test suites.

## What to read next
- Setup: [2-setup.md](2-setup.md)
- Architecture: [3-architecture.md](3-architecture.md)
- Data layer: [4-database.md](4-database.md)
- API reference: [5-api.md](5-api.md)
- Tests: [6-tests.md](6-tests.md)
- Troubleshooting: [7-troubleshooting.md](7-troubleshooting.md)
