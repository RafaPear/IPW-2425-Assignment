# Tests

Objective: validate core functionality without relying on external services.

## Tooling
- Runner: Mocha (`npm test`).
- Assertions: Chai; mocking: Sinon; utilities in [src/test/utils](src/test/utils).

## Coverage
- API client (stubbed fetch, no external HTTP traffic).
- Data providers (memory and Elasticsearch).
- Services, HTTP routes, rate limiting, errors, and helper utilities.

## Execution
```bash
npm test
```
Recommendations:
- Set `DATA=mem` in `.env` to avoid depending on Elasticsearch.
- Define `SECRET` to silence session warnings; `FOOTBALL_API_KEY` is unnecessary because calls are mocked.
- Filter suites with `npm test -- --grep "logic"` if needed.

## Expected output
- Mocha lists the suites with pass/fail assertions (no coverage reporter configured).
