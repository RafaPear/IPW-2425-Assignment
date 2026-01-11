# Architecture

FOCCACIA follows a simple layered structure: Express routes delegate to services, which talk to data providers (in-memory or Elasticsearch) and the football-data.org client. Handlebars renders the UI; REST routes return JSON.

## Components
- Server bootstrap: [src/main/foccacia-server.mjs](src/main/foccacia-server.mjs) loads env vars, picks the data provider (`DATA=mem` or `DATA=db`), configures logging, swagger, routers, and starts Express.
- Auth/session: [src/main/web/auth/passport-config.mjs](src/main/web/auth/passport-config.mjs) sets up passport-local, sessions, and template locals for authenticated users.
- Services: [src/main/Services/foccacia-logic.mjs](src/main/Services/foccacia-logic.mjs) validates inputs, orchestrates data access, and enriches player data via the football API client.
- Data providers: [src/main/Data/foccacia-mem-data.mjs](src/main/Data/foccacia-mem-data.mjs) stores users/groups in memory; [src/main/Data/foccacia-db-data.mjs](src/main/Data/foccacia-db-data.mjs) persists the same model into Elasticsearch (`users`, `groups` indexes). Index creation runs at startup when `DATA=db`.
- Football API client: [src/main/Data/foccacia-fapi-data.mjs](src/main/Data/foccacia-fapi-data.mjs) calls api.football-data.org/v4 with caching and a 12 req/min rate guard.
- Web API controllers: [src/main/web/api/foccacia-routes.mjs](src/main/web/api/foccacia-routes.mjs) exposes JSON endpoints for competitions, users, groups, and players; routers in [src/main/web/routes](src/main/web/routes) map URLs and auth.
- UI handlers: [src/main/web/ui](src/main/web/ui) renders Handlebars views under [views](views) for login, profile, competitions, and groups.
- Utilities and errors: [src/main/utils/foccacia-utils.mjs](src/main/utils/foccacia-utils.mjs) handles validation/logging/token parsing; [src/main/error/foccacia-error.mjs](src/main/error/foccacia-error.mjs) centralizes HTTP-friendly errors.

## Request path (example)
1. Client calls `/api/groups/:groupId/:playerId`.
2. Router ([src/main/web/routes/apiPlayers.mjs](src/main/web/routes/apiPlayers.mjs)) enforces session auth and dispatches to the API controller.
3. Controller calls `services.addPlayer`, which fetches the target group from the data provider and pulls players from the football API cache.
4. Data provider persists to memory or Elasticsearch, then a 200 response returns.

## Views and static assets
- Handlebars layouts live in [views/layouts](views/layouts) with pages under [views/users](views/users), [views/competitions](views/competitions), and [views/groups](views/groups).
- Static assets served from [public](public) (CSS, JS, images).

## Operational notes
- Swagger UI mounts at `/api-docs` using [docs/foccacia-api-spec.yaml](docs/foccacia-api-spec.yaml).
- Logs are written to `./logs/foccacia-<timestamp>.log` once the server boots.
- When `DATA=db`, the server health-checks Elasticsearch at `DB_HOST` before accepting traffic and falls back to in-memory if the check fails.
