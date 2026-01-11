# Database Design

## Elasticsearch Indexes

### Users index
Example document:
```json
{
  "username": "john_doe",
  "token": "unique_token",
  "password": "hashed_password",
  "groupAmount": 2
}
```
Key fields: `username` (keyword), `token` (keyword), `password` (keyword, stored as provided), `groupAmount` (integer).

### Groups index
Example document:
```json
{
  "token": "user_token",
  "id": 1,
  "name": "Team A",
  "description": "Football team",
  "competition": "PL",
  "year": 2025,
  "players": [
    { "id": 123, "name": "John Smith", "teamId": 10, "teamName": "Demo FC", "position": "Forward", "nationality": "PT", "age": 25 }
  ]
}
```
Key fields: `token` (owner token), `id` (per-user incremental id), `name`/`description` (text), `competition` (keyword code), `year` (integer), `players` (object, `enabled: false` so payload is stored as-is, not indexed).

## Data layer modes
FOCCACIA can run entirely in memory (`DATA=mem`) or persist users/groups in Elasticsearch (`DATA=db`).

### In-memory mode (default)
- Enabled when `DATA` is missing or set to `mem`.
- Users and groups live in process memory; data is lost on restart.
- Best for local development and tests.

### Elasticsearch mode
- Enabled with `DATA=db` and `DB_HOST` pointing to an Elasticsearch 9.2 instance (use the bundled `./startdb.sh`).
- On boot, [src/main/foccacia-server.mjs](src/main/foccacia-server.mjs) health-checks `DB_HOST` and auto-creates `users` and `groups`. If health checks fail, the app falls back to in-memory.

### Operational notes
- Writes include `refresh=wait_for` to make changes immediately searchable.
- No migrations; dropping an index wipes its data. Recreating indexes happens automatically on restart.

