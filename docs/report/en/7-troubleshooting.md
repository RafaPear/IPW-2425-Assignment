# Troubleshooting

Concise guide for common operational issues.

## Startup
- Application exits immediately: confirm `.env` defines `PORT` and `SECRET`.
- Port 3000 in use: run `lsof -i :3000` to identify the process; stop it or start with `PORT=3001 npm start`.
- Errors on boot in DB mode: ensure Elasticsearch is running (`./startdb.sh`), verify `DB_HOST`, and allow 30–60 s for startup.

## Authentication
- Unable to log in: create a user via **Create User**, then authenticate with the same credentials.
- 401 on API calls: include `Authorization: Bearer <token>` and ensure the session cookie from `/logIn` is present for protected routes.

## Football API
- Competition/team failures: supply a valid `FOOTBALL_API_KEY` and respect the 12 req/min limit.

## Elasticsearch
- Connection refused: wait for initialization, test with `curl $DB_HOST`, and review `elasticsearch-9.2.2/logs/`.
- Missing indexes: restart the application; `users` and `groups` are auto-created when `DATA=db`.

## npm install/runtime
- Dependency errors: `rm -rf node_modules package-lock.json && npm install`.
- JSON SyntaxError: typically malformed request payload; validate client bodies.

## Where to look
- Application logs: `logs/foccacia-*.log`.
- Swagger schema: http://localhost:3000/api-docs for request/response formats.
