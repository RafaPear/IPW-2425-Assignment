# Database Design

Data can reside in memory (default, ephemeral) or in Elasticsearch (persistent). This section describes the Elasticsearch model used when `DATA=db`.

## Elasticsearch indices

### `users` index
Example document:
```json
{
  "username": "john_doe",
  "token": "unique_token",
  "password": "hashed_password",
  "groupAmount": 2
}
```
Key fields:
- `username` (keyword) — unique identifier.
- `token` (keyword) — token issued to the user.
- `password` (keyword) — stored hash.
- `groupAmount` (integer) — count of groups created.

### `groups` index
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
Key fields:
- `token` (keyword) — owner token.
- `id` (integer) — per-user incremental identifier.
- `name`, `description` (text) — group metadata.
- `competition` (keyword) — competition code (for example, PL).
- `year` (integer) — season.
- `players` (object, `enabled: false`) — payload stored but not indexed (indexing disabled).

## Data layer modes
- **In-memory (`DATA=mem`, default)**: suitable for local development and tests; data is lost on restart.
- **Elasticsearch (`DATA=db`)**: requires `DB_HOST` (use bundled `./startdb.sh`). On startup, [src/main/foccacia-server.mjs](src/main/foccacia-server.mjs) health-checks `DB_HOST` and auto-creates `users` and `groups`. Failure to reach Elasticsearch triggers a fallback to in-memory.

## Operational notes
- Writes use `refresh=wait_for` so new documents are immediately searchable.
- There are no migrations; dropping an index removes its data. On restart, indices are recreated empty.
