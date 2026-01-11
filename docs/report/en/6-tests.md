# Tests

## Tooling
- Runner: Mocha (script: `npm test`).
- Assertions: Chai; mocking: Sinon; utilities in [src/test/utils](src/test/utils).

## What is covered
Unit and integration-style suites live in [src/test](src/test): API client, data providers (memory and Elasticsearch), services, routes, rate limiting, errors, and utility helpers. Tests stub `fetch`, so no live HTTP calls to api.football-data.org are made.

## How to run
```bash
npm test
```
Tips:
- Set `DATA=mem` in `.env` when running locally to avoid needing Elasticsearch.
- `SECRET` should be set to avoid warnings; `FOOTBALL_API_KEY` is not required because calls are mocked.
- Filter with Mocha grep: `npm test -- --grep "logic"`.

## Expected output
Mocha prints 11 suites (one per `*.test.js` plus helpers) with passing/failed assertions. No coverage reporter is configured.
