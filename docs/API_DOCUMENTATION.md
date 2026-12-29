# API

The interactive reference is at `/swagger-ui.html` on the backend and the OpenAPI document at `/v3/api-docs`. Paths below are relative to the backend. Browsers use the same paths under `/api` on the frontend origin.

## Conventions

- Send the access token as `Authorization: Bearer <token>`.
- Lists accept `page` (from 0) and `size` (1 to 100) and return `content`, `page`, `size`, `totalElements` and `totalPages`.
- Dates are `YYYY-MM-DD`, timestamps are ISO 8601 in UTC.
- Send amounts as decimal strings or numbers with at most two decimals.
- Endpoints that move money require an `Idempotency-Key` header of 8 to 80 characters. Repeat the same key to retry safely; use a new key for a new payment.

Errors share one format. `code` is stable and `fieldErrors` is present for validation failures.

```json
{
  "timestamp": "2026-12-29T07:21:26Z",
  "status": 422,
  "error": "Unprocessable Content",
  "code": "INSUFFICIENT_FUNDS",
  "message": "The account does not have enough funds for this transaction",
  "path": "/transfers"
}
```

## Authentication

| Method and path | Access | Purpose |
| --- | --- | --- |
| `POST /auth/register` | Public | Create a customer and sign in |
| `POST /auth/login` | Public | Sign in |
| `POST /auth/refresh` | Refresh cookie, `X-Haleon-Client` header | Replace the refresh token and return a new access token |
| `POST /auth/logout` | Refresh cookie, `X-Haleon-Client` header | End the session |

## Profile

| Method and path | Access | Purpose |
| --- | --- | --- |
| `GET /users/me` | Signed in | Current user |
| `PATCH /users/me` | Signed in | Change name, phone number or address |
| `PUT /users/me/password` | Signed in | Change the password and end every session |
| `GET /users/me/login-history` | Signed in | Own sign-in attempts |
| `GET /notifications` | Signed in | Notifications; `unreadOnly` |
| `GET /notifications/unread-count` | Signed in | Number of unread notifications |
| `POST /notifications/{id}/read` | Signed in | Mark one as read |
| `POST /notifications/read-all` | Signed in | Mark all as read |

## Customer banking

| Method and path | Purpose |
| --- | --- |
| `GET /accounts`, `POST /accounts` | List or open accounts; at most 10 open |
| `GET /accounts/{id}`, `PATCH /accounts/{id}` | Read or rename an account |
| `GET /accounts/{id}/statement` | Statement for `from` and `to`, up to 12 months |
| `GET /accounts/{id}/statement/csv` | The same statement as CSV |
| `GET /beneficiaries`, `POST /beneficiaries` | List or add beneficiaries by account number |
| `PUT /beneficiaries/{id}`, `DELETE /beneficiaries/{id}` | Rename or remove a beneficiary |
| `POST /transfers` | Send money to exactly one of `destinationAccountId` or `beneficiaryId` |
| `GET /transactions` | History; `accountId`, `type`, `status`, `category`, `direction`, `search`, `from`, `to` |
| `GET /transactions/{id}` | One transaction |
| `GET /goals`, `POST /goals` | List or add goals |
| `PUT /goals/{id}`, `DELETE /goals/{id}` | Change or remove a goal |
| `GET /analytics/cash-flow` | Income, spending and categories for `month` (`YYYY-MM`) with a six-month history |

## Staff

| Method and path | Access | Purpose |
| --- | --- | --- |
| `GET /admin/overview` | Employee, administrator | Totals for today |
| `GET /admin/accounts` | Employee, administrator | Accounts; `search`, `accountType`, `status`, `ownerId` |
| `PATCH /admin/accounts/{id}/status` | Employee, administrator | Freeze or unfreeze with a `reason`. Closing is for administrators and needs a zero balance |
| `POST /admin/accounts/{id}/deposits` | Employee, administrator | Post a cash deposit |
| `POST /admin/accounts/{id}/withdrawals` | Employee, administrator | Post a cash withdrawal |
| `GET /admin/transactions` | Employee, administrator | All transactions, same filters as the history |
| `GET /users`, `GET /users/{id}` | Employee, administrator | Users; `search`, `role`, `enabled` |
| `POST /users` | Administrator | Create a user with roles |
| `PATCH /users/{id}` | Administrator | Change user details |
| `PATCH /users/{id}/status` | Administrator | Enable or disable |
| `PUT /users/{id}/roles` | Administrator | Replace roles |
| `DELETE /users/{id}` | Administrator | Disable; records are kept |
| `GET /admin/audit-logs` | Administrator | Audit log; `search`, `action`, `outcome`, `from`, `to` |

## Health

`GET /actuator/health`, `/actuator/health/liveness` and `/actuator/health/readiness` are public and return status only.
