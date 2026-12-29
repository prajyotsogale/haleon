# Implementation plan

| Stage | Scope | Done when |
| --- | --- | --- |
| 1. Audit | Repository, builds, tests, security | `PROJECT_AUDIT.md` written, baseline recorded |
| 2. Backend foundation | Flyway schema, typed errors, validation, pagination | Schema validates against entities on PostgreSQL |
| 3. Identity | Registration, refresh rotation, logout, revocation, lockout, roles | Security tests pass |
| 4. Banking | Accounts, beneficiaries, transfers, cash operations, statements | Concurrency and idempotency tests pass |
| 5. Supporting modules | Notifications, audit, goals, analytics, administration | Endpoint tests pass |
| 6. Frontend foundation | SCSS design system, `data/` directory, API layer, session handling | Production build passes |
| 7. Frontend features | Dashboard and all functional areas | Exercised in a browser against the real API |
| 8. Delivery | Docker, Compose, CI, documentation | Stack runs from `docker compose up` |

## Decisions

| Decision | Reason |
| --- | --- |
| Cash deposits and withdrawals are staff operations | Customers must not be able to create money in their own account |
| Transfers go to the customer's own accounts or a saved beneficiary | The destination is always validated and ownership-checked |
| Refresh token in an `HttpOnly` cookie, access token in memory | Script injection cannot read a long-lived credential |
| Users are deactivated, never deleted | Transactions and audit records must keep their references |
| Financial overview instead of investments | There is no investment domain; showing invented holdings would be misleading |
| Single currency, INR by default | Savings/current accounts, CIF numbers and beneficiaries follow Indian banking terms |
