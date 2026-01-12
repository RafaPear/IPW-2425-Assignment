# API Reference

Base path: http://localhost:3000 (Swagger at `/api-docs`). JSON endpoints live under `/api/...`; server-rendered pages are under `/`.

## Authentication model
- Sessions: created via `/logIn` (passport-local); the session cookie is required for protected routes.
- Bearer token: JSON routes also require `Authorization: Bearer <user-token>`, issued at user creation.
- Public: competition and team listings do not require authentication.

See Swagger for request/response schemas and examples.

## REST endpoints

### Competitions (public)
- `GET /api/competitions` — list competitions (cached).
- `GET /api/competitions/:competitionCode/teams?season=YYYY` — teams and players for the given season.

### Users
- `POST /api/users` — create account `{ username, password }`; returns `{ username, token }`.
- `DELETE /api/users` — delete the authenticated user (requires session cookie and bearer token).
### Players within groups (authenticated)
- `POST /api/groups/:groupId/:playerId` — add player (validates competition/season alignment).
- `DELETE /api/groups/:groupId/:playerId` — remove player.

## Curl quickstart
```bash
# Create user and capture token
TOKEN=$(curl -s -X POST http://localhost:3000/api/users \
  -H 'Content-Type: application/json' \
  -d '{"username":"demo","password":"demo"}' | jq -r .token)

# After logging in via the UI to establish a session, create a group
curl -X POST http://localhost:3000/api/groups \
  -H "Authorization: Bearer ${TOKEN}" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Best XI","description":"PL 2024","competition":"PL","year":2024}'
```
