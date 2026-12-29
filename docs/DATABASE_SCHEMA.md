# Database schema

Flyway applies the migrations in `src/main/resources/db/migration` at startup. Hibernate only validates the schema.

| Migration | Creates |
| --- | --- |
| `V1__identity.sql` | Roles, users, sessions |
| `V2__banking.sql` | Accounts, beneficiaries, transactions, goals |
| `V3__notifications_and_audit.sql` | Notifications, audit log, immutability triggers |

```mermaid
erDiagram
    users ||--o{ user_roles : has
    roles ||--o{ user_roles : grants
    users ||--o{ refresh_tokens : holds
    users ||--o{ accounts : owns
    users ||--o{ beneficiaries : saves
    accounts ||--o{ beneficiaries : "is saved as"
    accounts |o--o{ transactions : "source"
    accounts |o--o{ transactions : "destination"
    users ||--o{ transactions : initiates
    users ||--o{ goals : sets
    accounts ||--o{ goals : funds
    users ||--o{ notifications : receives
    users |o--o{ audit_logs : "acts in"
```

## Tables

| Table | Key columns | Rules enforced by the database |
| --- | --- | --- |
| `users` | `email`, `cif_number`, `enabled`, `failed_login_attempts`, `locked_until` | Email is unique and lowercase |
| `roles`, `user_roles` | `role_name` | Three roles inserted by the migration |
| `refresh_tokens` | `session_id`, `token_hash`, `expires_at`, `rotated_at`, `revoked_at` | Only the hash is stored |
| `accounts` | `account_number`, `account_type`, `status`, `balance`, `currency`, `version` | Balance is never negative; a closed account is empty |
| `beneficiaries` | `owner_id`, `account_id`, `name`, `nickname` | One entry per owner and account |
| `transactions` | `reference`, `type`, `status`, `category`, `amount`, both accounts and both resulting balances, `failure_code`, `idempotency_key`, `request_hash` | Positive amount; accounts match the type; unique key per initiator; rows cannot be updated or deleted |
| `goals` | `account_id`, `icon`, `target_amount`, `saved_amount`, `target_date` | Positive target, non-negative savings |
| `notifications` | `type`, `title`, `message`, `read_at` | |
| `audit_logs` | `actor_email`, `action`, `outcome`, `entity_type`, `entity_id`, `ip_address` | Rows cannot be updated or deleted |

Money is `NUMERIC(19,2)` and time is `TIMESTAMPTZ`. Histories are indexed by owner and newest first, matching how they are read.

## Existing databases

Before this schema, tables were created by Hibernate. Flyway refuses to start on a non-empty schema without its history table. Start with an empty database, or write a dedicated migration if old users must be kept.
