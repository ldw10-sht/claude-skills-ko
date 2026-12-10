---
name: "ecc-api-design"
description: "REST API 엔드포인트, 리소스 이름, 상태 코드, 페이지네이션, 에러 응답, 버저닝을 설계하거나 검토할 때 사용."
---

# API Design Patterns (from ECC, MIT)

## Resources and URLs
- Resources are plural nouns, lowercase, kebab-case: /api/v1/team-members. Nest for ownership: /users/:id/orders. Use verbs only for non-CRUD actions: POST /orders/:id/cancel.
- Bad: /getUsers, /user, /team_members, /users/123/getOrders. Use query params for filtering.

## Methods
GET (safe, idempotent), POST (create/trigger), PUT (full replace, idempotent), PATCH (partial update), DELETE (idempotent).

## Status codes
200 GET/PUT/PATCH with body; 201 POST with Location header; 204 no body. 400 malformed/validation; 401 unauthenticated; 403 not authorized; 404 missing; 409 conflict; 422 semantically invalid; 429 rate limited. 500 unexpected (never leak details); 502 upstream failed; 503 overload with Retry-After. Never return 200 with an error body.

## Responses
- Success: { "data": {...} }. Collections add meta (total, page, per_page) and links (self, next, last).
- Errors: { "error": { "code": "validation_error", "message": "...", "details": [ { "field", "message", "code" } ] } }.

## Pagination
- Offset (?page=2&per_page=20): simple, supports page jumps; slow on large offsets and unstable under concurrent inserts. Use for admin views and search.
- Cursor (?cursor=...&limit=20): consistent performance, stable; no page jumping. Use for feeds, large data, public APIs (fetch limit+1 to compute has_next).

## Filtering, sorting, search
Equality ?status=active; comparisons ?price[gte]=10; lists ?category=a,b; sort ?sort=-created_at,price; search ?q=...; sparse fields ?fields=id,name.

## Auth and rate limits
Bearer token in Authorization header; API keys (X-API-Key) for server-to-server. Check ownership at the resource level (403 if not the owner) and roles for admin actions. Send X-RateLimit-Limit/Remaining/Reset; on excess return 429 with Retry-After. Typical tiers: anonymous 30/min per IP, authenticated 100/min per user, premium 1000/min per key.

## Versioning
Prefer URL versioning (/api/v1/). Do not version until needed; keep at most two active versions; announce deprecation (about 6 months for public APIs), add a Sunset header, return 410 after sunset. Adding fields/optional params/endpoints is non-breaking; removing or renaming fields, changing types, URLs, or auth is breaking.

## Validation
Validate input with a schema library (e.g. zod) and return 422 with field-level details; return 201 with a Location header on creation.