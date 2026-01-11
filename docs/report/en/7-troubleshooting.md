# Troubleshooting

## Startup
- App exits immediately: verify `.env` contains `PORT` and `SECRET`. Without `PORT` the server cannot bind.
- `EADDRINUSE` on port 3000: run `lsof -i :3000` and stop the conflicting process, or start with `PORT=3001 npm start`.
- 500 on boot in DB mode: ensure Elasticsearch is running (`./startdb.sh`), `DB_HOST` matches the server URL, and wait 30–60s for it to reach yellow/green.

## Authentication
- Cannot log in: create a user via the **Create User** page, then log in with the same username/password.
- API calls return 401: include `Authorization: Bearer <token>` and ensure you carry the session cookie from `/logIn` for routes behind the session middleware.

## Football API
- Competition/team requests fail: set a valid `FOOTBALL_API_KEY` and verify outbound HTTPS access. The client enforces a 12 req/min rate; slow down if you see too many requests errors.

## Elasticsearch
- `Connection refused`: wait for startup, then check with `curl $DB_HOST`. Inspect logs under `elasticsearch-9.2.2/logs/`.
- Missing indexes: restart the app; it auto-creates `users` and `groups` when `DATA=db`.

## npm install/runtime
- Dependency issues: `rm -rf node_modules package-lock.json && npm install`.
- SyntaxError: Unexpected token in JSON: usually a malformed request body; check client payloads.

## Where to look
- Application logs: `logs/foccacia-*.log`.
- Swagger schema: http://localhost:3000/api-docs for expected payloads.
