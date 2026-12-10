---
name: "ecc-security-review"
description: "인증, 사용자 입력, 비밀 값, API 엔드포인트, 결제 기능을 다루는 코드의 보안 체크리스트 검토가 필요할 때 사용."
---

# Security Review (from ECC, MIT)

Review code against these areas. Report each finding as: severity, location, issue, fix.

1. Secrets: no hardcoded keys, tokens, or passwords; read from environment variables and fail fast if missing; env files in .gitignore; no secrets in git history; production secrets in the hosting platform.
2. Input validation: validate all input with a schema (e.g. zod) using whitelists; restrict uploads by size, MIME type, and extension; never put raw input into queries; error messages must not leak internals.
3. SQL injection: never concatenate SQL; use parameterized queries or an ORM/query builder correctly (values in the params array; placeholder syntax depends on the driver).
4. Authentication and authorization: store tokens in httpOnly, Secure, SameSite cookies, not localStorage; check authorization before sensitive operations; use role-based access; enable Row Level Security on database tables where available.
5. XSS: sanitize user-supplied HTML (e.g. DOMPurify with a tiny allowlist); set a strict Content-Security-Policy (default-src 'self', base-uri 'self', object-src 'none', frame-ancestors 'none'); avoid 'unsafe-inline' and 'unsafe-eval'; rely on framework escaping.
6. CSRF: tokens on state-changing requests; SameSite=Strict cookies.
7. Rate limiting: on every API endpoint, stricter on expensive operations (search, login), per IP and per user.
8. Sensitive data exposure: never log passwords, tokens, or full card data; return generic errors to users and keep details and stack traces in server logs.
9. Blockchain (if relevant): verify wallet signatures, validate transaction recipient and amount, check balances, never sign blindly.
10. Dependencies: run the ecosystem's audit command, keep dependencies updated, commit lock files, use reproducible installs in CI, enable automated dependency updates.

## Security tests worth writing
Unauthenticated request returns 401; non-admin on admin route returns 403; invalid input returns 400; excess requests return 429.

## Pre-deployment checklist
Secrets in env vars; input validated; queries parameterized; XSS and CSRF protections on; tokens handled safely; role checks in place; rate limiting; HTTPS enforced; security headers (CSP, X-Frame-Options); generic errors; no sensitive logging; dependencies clean; RLS enabled; CORS configured; uploads validated.

Resources: OWASP Top 10, Web Security Academy. When in doubt, err on the side of caution.