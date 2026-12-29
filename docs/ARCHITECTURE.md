# Architecture

```mermaid
flowchart LR
    Browser -->|"/ and /api"| Next["Next.js server"]
    Next -->|"/api/* forwarded"| Spring["Spring Boot"]
    Spring --> Postgres[(PostgreSQL)]
```

The browser only talks to the Next.js origin. Requests to `/api/*` are forwarded to the backend, so the refresh cookie stays same-site and the browser needs no cross-origin access.

## Backend

A modular monolith. Each package under `src/main/java/Haleon` owns one business area with its controller, service, repository, entities and DTOs.

| Package | Responsibility |
| --- | --- |
| `auth` | Registration, sign-in, sessions, roles, users, security configuration, error responses |
| `account` | Opening, renaming, freezing and closing accounts |
| `beneficiary` | Saved recipients |
| `transaction` | Transfers, cash operations, history. `LedgerService` is the only code that changes a balance |
| `statement` | Period statements and CSV export |
| `goal` | Savings goals |
| `analytics` | Monthly income, spending and category totals |
| `notification` | In-app notifications |
| `audit` | Audit log and sign-in history |
| `admin` | Staff overview and account administration |
| `demo` | Fictional data, active only in the `demo` profile |
| `common` | Pagination, errors, hashing, shared configuration |

Controllers validate input and delegate. Entities never leave the service layer.

### How money moves

1. The request carries an `Idempotency-Key`. A key that was already used returns the original result, or a conflict if the request differs.
2. The accounts are locked with `SELECT … FOR UPDATE` in ascending id order, which prevents deadlocks between opposite transfers.
3. Ownership, account status and funds are checked while the locks are held.
4. Both balances and the transaction record are written in one database transaction.
5. A declined payment rolls back and is recorded separately as `FAILED`, so it stays visible without touching a balance.

Amounts are `BigDecimal` in Java and `NUMERIC(19,2)` in PostgreSQL. The database also refuses negative balances and any change to a stored transaction.

## Sessions

| Token | Lifetime | Where it lives |
| --- | --- | --- |
| Access token (JWT) | 5 minutes | Browser memory |
| Refresh token | 7 days, replaced on every use | `HttpOnly`, `SameSite=Strict` cookie; only its hash is stored |

- Every access token names its session, and the session is checked on each request. Signing out, changing a password, disabling a user or changing roles takes effect immediately.
- Using an already replaced refresh token ends the session. A 10-second grace period tolerates two tabs refreshing together.
- Refresh and sign-out require the `X-Haleon-Client` header, which another site cannot send without a CORS approval.
- Five failed sign-ins lock the user for 15 minutes.

### Roles

| Action | Customer | Employee | Administrator |
| --- | --- | --- | --- |
| Own accounts, transfers, goals, statements | Yes | | |
| Find users, accounts and transactions | | Yes | Yes |
| Post cash, freeze and unfreeze accounts | | Yes | Yes |
| Close accounts, manage users and roles, read the audit log | | | Yes |

Staff cannot operate on their own accounts, and administrators cannot change their own roles or status. The frontend hides what a role cannot use; the backend enforces it.

## Frontend

| Directory | Responsibility |
| --- | --- |
| `app` | Routes, layouts and metadata. Server components that load content and render a feature |
| `features` | One directory per functional area |
| `components/ui`, `components/layout`, `components/providers` | Shared building blocks, application shell, session and toasts |
| `hooks` | TanStack Query hooks, one file per resource |
| `services` | Axios client and typed endpoint calls |
| `data` | Editorial content and configuration |
| `styles` | Design tokens, mixins and global rules |
| `types` | API types |

Server data lives in TanStack Query only. A mutation invalidates the queries it affects, so balances refresh after every transfer.

### Design system

SCSS Modules without a utility framework. `styles/_variables.scss` holds spacing, type, radius and breakpoint tokens, `styles/_theme.scss` holds colours as CSS custom properties and `styles/_mixins.scss` holds shared patterns. Modules load them with `@use 'variables'`.

The three-column dashboard starts at 80rem and scales with the tighter of window width and height, so it fits on one screen. Between 48rem and 80rem it uses two columns, and below that one column ordered by importance: balance, cash flow, transfer, history.

Chart colours come from the reference design. Mint and yellow have low contrast on white, so each slice is separated by a gap and always listed by name and percentage; colour is never the only cue.

### Content and CMS

`data/` separates what editors change from what the bank records.

| Path | Contents |
| --- | --- |
| `data/content` | Page introductions, sign-in copy, help, announcements |
| `data/navigation` | Menus and the roles that see them |
| `data/configuration` | Application settings, category and goal presentation, labels |
| `data/schemas` | Zod schema for each content type |
| `data/seeds` | Fictional API records for tests |

Pages read content through `getContent(key)`, which validates it. To adopt a CMS, implement `ContentSource` in `data/content-source.ts` and pass it to `createContentReader`. Balances, transactions and other banking data always come from the API.
