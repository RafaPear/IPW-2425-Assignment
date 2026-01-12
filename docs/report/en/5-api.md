# API Reference

Base path: http://localhost:3000 (Swagger at `/api-docs`). JSON endpoints live under `/api/...`; server-rendered pages
are under `/`.

![Foccacia Diagram](../../foccacia-diagram.png)

## Authentication Model

The application uses **two complementary authentication mechanisms**:

- **Sessions** (cookies): Created at `/logIn` using username/password via passport-local. The session cookie is *
  *required for all authenticated requests** and is automatically sent by browsers.
- **Bearer tokens**: JSON API routes also require `Authorization: Bearer <token>` header. Tokens are issued when
  creating a user via `POST /api/users`.
- **Public routes**: Competition and team listings do not require authentication.

For browser-based requests (HTML pages), the session cookie is sufficient. For programmatic API access (scripts, mobile
apps), include both the session (if available) and the Bearer token.

See Swagger at `/api-docs` for detailed request/response schemas and examples.

## REST API Endpoints

### Competitions (public)

- `GET /api/competitions` — list all competitions (cached from football-data.org).
- `GET /api/competitions/:competitionCode/teams?season=YYYY` — teams and players for a given competition and season.

### Users

- `POST /api/users` — create user account `{ username, password }`; returns `{ username, token }`.
    - The returned token should be stored and used in `Authorization: Bearer <token>` headers for API calls.
    - Returns **201 Created** on success, **400 Bad Request** if fields missing, **409 Conflict** if user exists
- `DELETE /api/users` — delete authenticated user (requires session and bearer token).
    - Returns **204 No Content** on success, **401 Unauthorized** if not authenticated

### Groups (authenticated)

- `POST /api/groups` — create a group: `{ name, description, competition, year }`; returns the created group object.
    - Returns **201 Created** on success, **400 Bad Request** if validation fails, **401 Unauthorized** if missing token
- `GET /api/groups` — list all groups belonging to the authenticated user.
    - Returns **200 OK**, **401 Unauthorized** if missing token
- `GET /api/groups/:groupId` — retrieve details of a specific group, including its players.
    - Returns **200 OK**, **404 Not Found** if group doesn't exist or unauthorized, **401 Unauthorized** if missing
      token
- `PUT /api/groups/:groupId` — update group name or description: `{ name?, description? }`.
    - Returns **200 OK** on success, **400 Bad Request** if invalid groupId, **404 Not Found** if not found, **401
      Unauthorized** if missing token
- `DELETE /api/groups/:groupId` — delete a group and all its player assignments.
    - Returns **204 No Content** on success, **404 Not Found** if group doesn't exist, **401 Unauthorized** if missing
      token

### Players in Groups (authenticated)

- `POST /api/groups/:groupId/:playerId` — add a player to a group (validates player exists in competition/season).
    - Returns **200 OK** on success, **404 Not Found** if player/group not found, **409 Conflict** if player already in
      group, **401 Unauthorized** if missing token
- `DELETE /api/groups/:groupId/:playerId` — remove a player from a group.
    - Returns **200 OK** on success, **404 Not Found** if player/group not found, **401 Unauthorized** if missing token

## HTTP Status Codes

The API uses standard HTTP status codes:

| Code | Meaning               | When Used                                                                         |
|------|-----------------------|-----------------------------------------------------------------------------------|
| 200  | OK                    | Successful GET, PUT, or player operations                                         |
| 201  | Created               | User or group successfully created                                                |
| 204  | No Content            | Successful DELETE operation                                                       |
| 400  | Bad Request           | Invalid input, missing required fields, malformed parameters                      |
| 401  | Unauthorized          | Missing or invalid Authorization Bearer token                                     |
| 404  | Not Found             | Resource doesn't exist or not owned by authenticated user                         |
| 409  | Conflict              | Resource already exists (duplicate user) or constraint violation (max 11 players) |
| 429  | Too Many Requests     | Rate limit exceeded on external API (football-data.org)                           |
| 500  | Internal Server Error | Unexpected server error                                                           |

## Web Pages (HTML Routes)

The application also provides server-rendered HTML pages:

- `GET /` — home page.
- `GET /logIn` — login form.
- `POST /logIn` — authenticate with username/password; creates session.
- `POST /logout` — destroy session.
- `GET /profile` — user profile (requires session).
- `POST /profile/update-password` — change password (requires session).
- `GET /competitions` — browse competitions.
- `GET /groups` — manage groups (requires session).
- `GET /groups/:groupId` — view group details (requires session).

## API Testing

The repository includes HTTP request files compatible with the REST Client Visual Studio Code plugin for testing all API
endpoints. Files are organized in the `docs/http/` folder:

- **docs/http/foccacia-api-requests.http** — Comprehensive merged test requests for all API operations:
    - User creation and authentication
    - Competition and team queries
    - Group CRUD operations (create, read, update, delete)
    - Player management in groups
    - Organized by sections with clear documentation
    - Includes Portuguese and English examples

- **docs/http/elatic-search-api-requests.http** — Database-specific requests for Elasticsearch operations (when using DB storage)

These requests can be executed directly in VS Code using the REST Client extension, with support for Bearer token
variables and environment-based host configuration.

## cURL Quickstart

```bash
# 1. Create user and capture token
TOKEN=$(curl -s -X POST http://localhost:3000/api/users \
  -H 'Content-Type: application/json' \
  -d '{"username":"demo","password":"demo"}' | jq -r .token)

# 2. Log in via the UI at http://localhost:3000/logIn to establish session cookie
#    (This step is necessary because some routes require session + token)

# 3. Create a group
curl -X POST http://localhost:3000/api/groups \
  -H "Authorization: Bearer ${TOKEN}" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Best XI","description":"Premier League 2024","competition":"PL","year":2024}'

# 4. List your groups
curl -H "Authorization: Bearer ${TOKEN}" \
  http://localhost:3000/api/groups

# 5. Get competitions
curl http://localhost:3000/api/competitions

# 6. Add a player to your group (requires player ID from competition data)
curl -X POST http://localhost:3000/api/groups/1/10 \
  -H "Authorization: Bearer ${TOKEN}"
```

## External API Reference: football-data.org

The application integrates with the football-data.org API (v4) to fetch competition and team data. Below are the main
endpoints used:

| Name                | Description                                 | URI                           | Filters         |
|---------------------|---------------------------------------------|-------------------------------|-----------------|
| Team                | Show one particular team                    | `/v4/teams/{id}`              | -               |
| Person              | List one particular person                  | `/v4/persons/{id}`            | -               |
| Competition / Teams | List all teams for a particular competition | `/v4/competitions/{id}/teams` | `season={YEAR}` |
| Competition         | List one particular competition             | `/v4/competitions/PL`         | -               |
| Competition         | List all available competitions             | `/v4/competitions/`           | `areas={AREAS}` |

### Filters

| Filter | Type               | Description / Possible values                   |
|--------|--------------------|-------------------------------------------------|
| season | String `/yyyy/`    | The starting year of a season e.g. 2017 or 2016 |
| areas  | String `/\d+,\d+/` | Comma separated list of area ids                |

### Rate Limiting

The application implements a 12 requests/minute rate limit when accessing the football-data.org API, with in-memory
caching to minimize API calls. The cache is automatically cleared between test runs.

### API Key Configuration

To use the external API, set the `FOOTBALL_API_KEY` environment variable in your `.env` file with a valid
api.football-data.org token.
