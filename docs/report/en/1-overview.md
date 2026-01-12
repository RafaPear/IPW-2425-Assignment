# FOCCACIA — Project Overview

Academic project for the course **Introduction to Web Programming** (LEIC, ISEL). Team: **Rafael Pereira (52880)**, *
*Ian Frunze (ID pending)**, **Tito Silve (ID pending)**.

## Purpose

- Web application to browse official competitions and squads via the football-data.org API and build a "Best XI" per
  season.
- Users register, authenticate, and manage player groups. Each account receives a dedicated token for API consumption;
  no administrator role exists.
- The system exposes a REST API alongside a server-rendered UI.

## Stack

- Node.js (ES modules) with Express 5 and Handlebars rendering.
- Authentication with passport-local sessions and bearer-token checks on API routes.
- Data backends: in-memory (default) or Elasticsearch 9.2 for persistence.
- External integration: football-data.org API with in-memory caching and a 12 requests/minute rate limit.

## Repository map

- [src/main/foccacia-server.mjs](../../../src/main/foccacia-server.mjs): entry point; selects data backend, wires routers,
  logging, and Swagger.
- [src/main/web](../../../src/main/web): API controllers, UI handlers, auth configuration, and Express routers.
- [views](../../../views) and [public](../../../public): Handlebars templates and static assets.
- [src/test](../../../src/test): Mocha/Sinon/Chai suites.

## Next steps

- Setup: [2-setup.md](2-setup.md)
- Architecture: [3-architecture.md](3-architecture.md)
- Data layer: [4-database.md](4-database.md)
- API reference: [5-api.md](5-api.md)
- Tests: [6-tests.md](6-tests.md)
- Troubleshooting: [7-troubleshooting.md](7-troubleshooting.md)
