# Auth module

**Owner:** _assign teammate_

## Endpoints
- `POST /api/auth/signup` — Employee only
- `POST /api/auth/login` — returns JWT
- `POST /api/auth/forgot-password` — emails reset link via Resend
- `POST /api/auth/reset-password` — set new password with token
- `GET /api/auth/me` — current user

## Rules
- No role picker on signup
- Zod validate email/password
- Use `bcryptjs` + `jsonwebtoken`
- Emails sent via Resend (`shared/email`)
