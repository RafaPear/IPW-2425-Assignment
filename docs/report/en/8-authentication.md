# Authentication & Authorization

## Overview

The system uses **dual authentication**:

- **Session-based** (for web pages): Username + password login creates a 24-hour session cookie
- **Token-based** (for APIs): Bearer tokens for programmatic access

This allows both interactive web browsing and API automation.

## Session-Based Authentication (Web Pages)

### Login Flow

1. User navigates to `GET /logIn` to view the login form
2. Submits credentials via `POST /logIn` with `{ username, password }`
3. Passport-local strategy validates credentials via `services.verifyUser()`
4. On success, Express session is created and stored in a cookie (24-hour expiry)
5. User is redirected to dashboard/home page

### Session Persistence

- Session cookie is automatically sent by browsers on every request
- Stored in-memory by express-session (lost on restart)
- Duration: 24 hours from login
- Cookie name: `connect.sid` (Express default)

### Protected Routes

Routes like `GET /profile`, `GET /groups`, and `PUT /api/groups/:id` require:

- Valid session cookie from `passport.session()` middleware
- The authenticated user is available as `req.user`

### Logout

`POST /logout` destroys the session cookie, clearing authentication.

## Token-Based Authentication (APIs)

### Token Issuance

When creating a user via `POST /api/users`:

**Request:**

```json
{ 
  "username": "alice", 
  "password": "secret" 
}
```

**Response:**

```json
{ 
  "username": "alice", 
  "token": "uuid-string-here" 
}
```

The token is a random UUID generated server-side and stored in the database.

### Token Usage

Include the token in the `Authorization` header for API calls:

```bash
curl -H "Authorization: Bearer <token>" \
  http://localhost:3000/api/groups
```

### Token Validation

The middleware `userAuthMiddleware` (
in [src/main/foccacia-server-utils.mjs](../../../src/main/foccacia-server-utils.mjs)):

1. Extracts token from `Authorization: Bearer <token>` header
2. Calls `services.getUserByToken(token)` to verify token exists
3. If valid, allows the request; otherwise returns 401 Unauthorized

## Combined Requirement for Protected APIs

Some routes like `PUT /api/groups/:id` require **BOTH**:

- A valid session cookie (from logging in at `/logIn`)
- A valid Bearer token in the `Authorization` header

This dual requirement ensures:

- Browsers can use the UI (session is sufficient)
- API clients can use the token (token is sufficient)
- Additional security for sensitive operations (both required)

## Implementation Details

### Session Management

- Framework: [express-session](https://github.com/expressjs/session)
- Storage: In-memory (default; configurable)
- Serialization: User is serialized by token (`passport.serializeUser`)
- Deserialization: Token is looked up to restore user object

### Token Management

- Generation: `crypto.randomUUID()`
- Storage: In `users` index (memory or Elasticsearch)
- Lookup: Via `data.getUserByToken(token)`

### Password Handling

- User passwords are stored as-is (no hashing in current implementation)
- **Warning**: In production, passwords should be hashed (bcrypt, argon2)

## Security Considerations

### Current Implementation

- Passwords stored in plaintext ❌
- Sessions last 24 hours ✓
- Bearer tokens are random UUIDs ✓
- HTTPS not enforced in development ❌

### Recommendations for Production

1. Hash passwords with bcrypt or argon2
2. Use HTTPS/TLS for all communications
3. Implement token expiry (e.g., 30 days)
4. Add refresh token mechanism
5. Rate-limit login attempts
6. Add CSRF protection for form submissions
7. Validate Bearer token on every protected request

## User Profile & Password Management

### View Profile

`GET /profile` (requires session):

- Returns user profile page with current username
- Shows option to change password

### Change Password

`POST /profile/update-password` (requires session):

```bash
curl -X POST http://localhost:3000/profile/update-password \
  -d '{ "oldPassword": "old", "newPassword": "new" }'
```

Validates:

- Current password matches before allowing change
- New password is not empty

## Error Codes

### Authentication Errors

- `401 Unauthorized` — Missing or invalid token on API routes
- `403 Forbidden` — Insufficient permissions or invalid session
- `400 Bad Request` — Missing username/password on login

### Token Errors

Common causes:

- Token not included: `curl ... http://localhost:3000/api/groups` (missing header)
- Token format wrong: `Bearer <token>` is the correct format (not just the token)
- Token expired: API server has no built-in token expiry; tokens are valid indefinitely
- User deleted: Token becomes invalid if user account is deleted

