# Architecture

High-level view: Express routes delegate to services, which call data providers (memory or Elasticsearch) and the
football-data.org client. Handlebars renders the UI; REST endpoints return JSON.

![Foccacia Module Hierarchy](../../foccacia-module-hierarchy.png)

![Foccacia Request Path Example](../../foccacia-request-path-example.png)

## Components

- Server bootstrap — [src/main/foccacia-server.mjs](../../../src/main/foccacia-server.mjs): loads configuration, selects
  `DATA=mem` or `DATA=db`, wires logging, Swagger, routers, and starts Express.
- Auth/session — [src/main/web/auth/passport-config.mjs](../../../src/main/web/auth/passport-config.mjs): passport-local
  strategy, session management, and template locals for authenticated users. Sessions last 24 hours; tokens are
  persisted in cookies for template access.
- Services — [src/main/Services/foccacia-logic.mjs](../../../src/main/Services/foccacia-logic.mjs): input validation,
  orchestration of data access, and player enrichment via the football API client. All business logic is centralized
  here.
- Data providers — [src/main/Data/foccacia-mem-data.mjs](../../../src/main/Data/foccacia-mem-data.mjs) (in-memory)
  and [src/main/Data/foccacia-db-data.mjs](../../../src/main/Data/foccacia-db-data.mjs) (Elasticsearch indices `users`
  and `groups`, auto-created on startup when `DATA=db`).
- Football API client — [src/main/Data/foccacia-fapi-data.mjs](../../../src/main/Data/foccacia-fapi-data.mjs): calls
  api.football-data.org/v4 with in-memory caching and a 12 requests/minute rate limit. Cache is cleared between tests.

## Request Flow

A typical request flows through these layers:

1. **HTTP Request** — arrives at Express router (e.g., `POST /api/groups`).
2. **Router** — [src/main/web/routes/groups.mjs](../../../src/main/web/routes/groups.mjs)
   or [src/main/web/api/foccacia-routes.mjs](../../../src/main/web/api/foccacia-routes.mjs) forwards to controller.
3. **Web Controller** — [src/main/web/ui/foccacia-site.mjs](../../../src/main/web/ui/foccacia-site.mjs) (UI) or API
   handler extracts request parameters and calls service.
4. **Service Layer** — [src/main/Services/foccacia-logic.mjs](../../../src/main/Services/foccacia-logic.mjs) validates
   inputs and calls data provider or external API.
5. **Data/API Layer** — Data provider (memory or Elasticsearch) persists or retrieves data; Football API client fetches
   external team/player data.
6. **Response** — Service returns data; controller renders (Handlebars template) or returns JSON; Express sends to
   client.

## Error Handling

Errors are centralized in [src/main/error/foccacia-error.mjs](../../../src/main/error/foccacia-error.mjs). The system
throws typed errors (BadRequest, NotFound, Conflict, etc.) with HTTP status codes and optional context. A middleware
catches these and sends appropriate JSON responses.

## Views and static assets

- Layouts in [views/layouts](../../../views/layouts); pages
  in [views/users](../../../views/users), [views/competitions](../../../views/competitions), [views/groups](../../../views/groups).
- Static assets served from [public](../../../public).

## Operational notes

- Swagger UI at `/api-docs` (spec: [docs/foccacia-api-spec.yaml](../../foccacia-api-spec.yaml)).
- Logs written to `./logs/foccacia-<timestamp>.log` after server startup.
- With `DATA=db`, the server health-checks `DB_HOST`; on failure, it falls back to the in-memory provider to preserve
  service availability.
