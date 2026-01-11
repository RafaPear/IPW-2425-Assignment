# API reference

Base path: `http://localhost:3000` (Swagger at `/api-docs`). JSON responses are under `/api/...`; the server-rendered UI lives under `/`.

## Authentication model
- User endpoints use session cookies set by the `/logIn` form (passport-local). JSON routes require the bearer token in `Authorization: Bearer <user-token>` (returned when the user is created) in addition to the session cookie.
- Public: competition listing and team listing endpoints do not require auth.

## Endpoints (REST)

### Competitions (public)
- `GET /api/competitions` → list competitions (cached).
- `GET /api/competitions/:competitionCode/teams?season=YYYY` → teams and players for a season.

### Users
- `POST /api/users` (public): `{ username, password }` → `201` with `{ username, token }`.
- `DELETE /api/users` (logged-in user): requires session cookie and bearer token; deletes the authenticated user.

### Groups (logged-in user)
These routes sit behind the session middleware; call `/logIn` first to obtain a session cookie, then include your bearer token in the header.
- `POST /api/groups` → create group. Body: `{ name, description, competition, year }`.
- `GET /api/groups` → list caller's groups.
- `GET /api/groups/:groupId` → group details.
- `PUT /api/groups/:groupId` → update name/description. Body: `{ name?, description? }`.
- `DELETE /api/groups/:groupId` → delete group.

### Players inside groups (logged-in user)
- `POST /api/groups/:groupId/:playerId` → add player (validated against the competition season).
- `DELETE /api/groups/:groupId/:playerId` → remove player.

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
