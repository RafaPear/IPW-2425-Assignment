# Architecture

High-level view: Express routes delegate to services, which call data providers (memory or Elasticsearch) and the football-data.org client. Handlebars renders the UI; REST endpoints return JSON.

## Components
- Server bootstrap — [src/main/foccacia-server.mjs](src/main/foccacia-server.mjs): loads configuration, selects `DATA=mem` or `DATA=db`, wires logging, Swagger, routers, and starts Express.
- Auth/session — [src/main/web/auth/passport-config.mjs](src/main/web/auth/passport-config.mjs): passport-local strategy, session management, and template locals for authenticated users.
- Services — [src/main/Services/foccacia-logic.mjs](src/main/Services/foccacia-logic.mjs): input validation, orchestration of data access, and player enrichment via the football API client.
- Data providers — [src/main/Data/foccacia-mem-data.mjs](src/main/Data/foccacia-mem-data.mjs) (in-memory) and [src/main/Data/foccacia-db-data.mjs](src/main/Data/foccacia-db-data.mjs) (Elasticsearch indexes `users` and `groups`, auto-created on startup when `DATA=db`).
- Football API client — [src/main/Data/foccacia-fapi-data.mjs](src/main/Data/foccacia-fapi-data.mjs): calls api.football-data.org/v4 with caching and a 12 req/min guard.
- Web API controllers — [src/main/web/api/foccacia-routes.mjs](src/main/web/api/foccacia-routes.mjs): JSON endpoints for competitions, users, groups, and players; routers in [src/main/web/routes](src/main/web/routes) map URLs and enforce auth.
- UI handlers — [src/main/web/ui](src/main/web/ui): prepares data for Handlebars views under [views](views).
- Utilities and errors — [src/main/utils/foccacia-utils.mjs](src/main/utils/foccacia-utils.mjs) (validation/logging/token parsing) and [src/main/error/foccacia-error.mjs](src/main/error/foccacia-error.mjs) (HTTP-friendly errors).

## Request path (example)
1. Client invokes `/api/groups/:groupId/:playerId`.
2. Router ([src/main/web/routes/apiPlayers.mjs](src/main/web/routes/apiPlayers.mjs)) enforces session auth and dispatches to the controller.
3. Controller calls `services.addPlayer`, which loads the group from the data provider and fetches players from the football API cache.
4. Data provider persists to memory or Elasticsearch and returns a success response.

## Views and static assets
- Layouts in [views/layouts](views/layouts); pages in [views/users](views/users), [views/competitions](views/competitions), [views/groups](views/groups).
- Static assets served from [public](public).

## Operational notes
- Swagger UI at `/api-docs` (spec: [docs/foccacia-api-spec.yaml](docs/foccacia-api-spec.yaml)).
- Logs written to `./logs/foccacia-<timestamp>.log` after server startup.
- With `DATA=db`, the server health-checks `DB_HOST`; on failure, it falls back to the in-memory provider to preserve service availability.
