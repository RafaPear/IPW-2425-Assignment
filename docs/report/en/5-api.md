# API Reference

Base path: http://localhost:3000 (Swagger at `/api-docs`). JSON endpoints live under `/api/...`; server-rendered pages are under `/`.

![Foccacia Diagram](../../foccacia-diagram.png)

## Authentication Model

The application uses **two complementary authentication mechanisms**:

- **Sessions** (cookies): Created at `/logIn` using username/password via passport-local. The session cookie is **required for all authenticated requests** and is automatically sent by browsers.
- **Bearer tokens**: JSON API routes also require `Authorization: Bearer <token>` header. Tokens are issued when creating a user via `POST /api/users`.
- **Public routes**: Competition and team listings do not require authentication.

For browser-based requests (HTML pages), the session cookie is sufficient. For programmatic API access (scripts, mobile apps), include both the session (if available) and the Bearer token.

See Swagger at `/api-docs` for detailed request/response schemas and examples.

## REST API Endpoints

### Competitions (public)
- `GET /api/competitions` — list all competitions (cached from football-data.org).
- `GET /api/competitions/:competitionCode/teams?season=YYYY` — teams and players for a given competition and season.

### Users
- `POST /api/users` — create user account `{ username, password }`; returns `{ username, token }`.
  - The returned token should be stored and used in `Authorization: Bearer <token>` headers for API calls.
- `DELETE /api/users` — delete authenticated user (requires session and bearer token).

### Groups (authenticated)
- `POST /api/groups` — create a group: `{ name, description, competition, year }`; returns the created group object.
- `GET /api/groups` — list all groups belonging to the authenticated user.
- `GET /api/groups/:groupId` — retrieve details of a specific group, including its players.
- `PUT /api/groups/:groupId` — update group name or description: `{ name?, description? }`.
- `DELETE /api/groups/:groupId` — delete a group and all its player assignments.

### Players in Groups (authenticated)
- `POST /api/groups/:groupId/:playerId` — add a player to a group (validates player exists in competition/season).
- `DELETE /api/groups/:groupId/:playerId` — remove a player from a group.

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

The application integrates with the football-data.org API (v4) to fetch competition and team data. Below are the main endpoints used:

| Name | Description | URI | Filters |
|------|-------------|-----|---------|
| Team | Show one particular team | `/v4/teams/{id}` | - |
| Person | List one particular person | `/v4/persons/{id}` | - |
| Competition / Teams | List all teams for a particular competition | `/v4/competitions/{id}/teams` | `season={YEAR}` |
| Competition | List one particular competition | `/v4/competitions/PL` | - |
| Competition | List all available competitions | `/v4/competitions/` | `areas={AREAS}` |

### Filters

| Filter | Type | Description / Possible values |
|--------|------|-------------------------------|
| season | String `/yyyy/` | The starting year of a season e.g. 2017 or 2016 |
| areas | String `/\d+,\d+/` | Comma separated list of area ids |

### Rate Limiting

The application implements a 12 requests/minute rate limit when accessing the football-data.org API, with in-memory caching to minimize API calls. The cache is automatically cleared between test runs.

### API Key Configuration

To use the external API, set the `FOOTBALL_API_KEY` environment variable in your `.env` file with a valid api.football-data.org token.

