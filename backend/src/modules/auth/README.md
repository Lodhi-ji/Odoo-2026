# Auth module

**Owner:** _assign teammate_

## Endpoints
- `POST /api/auth/signup` — Employee only
- `POST /api/auth/login` — returns JWT
- `POST /api/auth/forgot-password`
- `GET /api/auth/me` — current user

## Rules
- No role picker on signup
- Zod validate email/password
- Use `bcryptjs` + `jsonwebtoken`
