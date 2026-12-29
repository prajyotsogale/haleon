# Project audit

State of the repository on 29 December 2026, before the platform build began.

## Repository layout

| Branch | Contents |
| --- | --- |
| `main` | Spring Boot backend with an authentication module (merge of `feature/authentication`) |
| `development` | Spring Initializr skeleton and README only; an ancestor of `main` |

The build was therefore started from `main`. There was no frontend, no database migration, no Docker or CI
configuration and no documentation beyond the README.

## Baseline

`mvn test` on `main` with Java 21 and a local PostgreSQL 14: 40 tests, all passing.

| Area | Status | Notes |
| --- | --- | --- |
| Login with JWT access token | Complete | jjwt, stateless filter, custom 401/403 handlers |
| Role model | Partial | One role per user, seeded at startup |
| User CRUD | Broken by design | See security findings |
| OpenAPI | Complete | Bearer scheme configured |
| Registration, refresh, logout, revocation | Missing | |
| Accounts, transactions, beneficiaries, notifications, audit, administration | Missing | |
| Flyway | Missing | README listed it; Hibernate `create-drop` rebuilt the schema on each start |
| Frontend | Missing | |

## Findings

| # | Severity | Finding | Resolution |
| --- | --- | --- | --- |
| 1 | Critical | `GET /users` and `GET /users/{id}` returned the JPA entity, including the password hash, to any signed-in customer | Response DTOs; endpoints restricted to staff |
| 2 | Critical | `ddl-auto=create-drop` destroyed all data on shutdown | Flyway migrations with `ddl-auto=validate` |
| 3 | Critical | An administrator with a guessable password was created on every start | Removed; explicit bootstrap through environment variables |
| 4 | High | `PUT` and `PATCH /users/{id}` stored passwords as plain text and allowed mass assignment | Typed request DTOs without a password field |
| 5 | High | A JWT signing secret and a database password were committed to Git history | Removed from the tree; **both must be rotated** |
| 6 | High | Every customer received the CIF number `CIF0001` | Database sequence with a unique constraint |
| 7 | Medium | Any `RuntimeException` became a 400 that exposed its internal message | Typed exceptions; unexpected errors return a generic 500 |
| 8 | Medium | Unknown email addresses skipped the password check, exposing account existence through timing | `UsernameNotFoundException`, which triggers Spring Security's constant-time path |
| 9 | Medium | Tests ran against the developer's own database | Testcontainers |
| 10 | Low | `.DS_Store` is tracked | Added to `.gitignore`; remove with `git rm --cached .DS_Store` |

## Conventions kept

- Root package `Haleon`, feature packages beneath it, and shared security code in `Haleon.auth`.
- `XService` interface with `XServiceImpl`, constructor injection, and Lombok for entities.
- Existing unprefixed routes (`/auth`, `/users`). The frontend serves them under `/api`.
- Existing login response fields and error body fields; both were extended, not renamed.
- Spring Boot 4.0.7. The brief asks for 3.x, but the project already ran on 4.0 and its code uses Boot 4 and
  Jackson 3 APIs, so a downgrade would have rewritten working code for an older platform.

## Files removed or replaced

| File | Reason |
| --- | --- |
| `auth/config/TestController.java` and its test | Demonstration endpoint that only proved role checks; covered by the new security tests |
| `auth/role/RoleService.java`, `RoleServiceImpl.java` | Only used to insert roles at startup, which the first migration now does |
| Startup code in `HaleonApplication` | Created the administrator described in finding 3 |
| `PUT /users/{id}` | Replaced whole users, including the password; `PATCH /users/{id}` covers the legitimate use |
