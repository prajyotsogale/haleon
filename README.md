# Haleon

Haleon is a full-stack digital banking application: accounts, transfers, beneficiaries, statements, savings goals, spending analytics, notifications and a staff console with an audit log.

It is a portfolio project. It is not a bank, connects to no banking network and must not hold real customer data or money.

## Stack

| Part | Technology |
| --- | --- |
| Backend | Java 21, Spring Boot 4, Spring Security, Spring Data JPA, Flyway, PostgreSQL 17 |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, SCSS Modules, TanStack Query, Axios, Recharts |
| Tests | JUnit 5, Mockito, Testcontainers; Vitest, Testing Library, MSW |
| Delivery | Docker, Docker Compose, GitHub Actions |

## Run with Docker

```bash
cp .env.example .env
```

Replace the placeholders in `.env`, then:

```bash
docker compose up --build
```

Open http://localhost:3000. The API is on http://localhost:8080 and its documentation on http://localhost:8080/swagger-ui.html.

### Demo data

Set `SPRING_PROFILES_ACTIVE=demo` and choose a `DEMO_PASSWORD` in `.env` before the first start. An empty database is then filled with fictional people and six months of transactions. All of these users have the password you chose:

| Email | Role |
| --- | --- |
| `customer@haleon.example` | Customer |
| `employee@haleon.example` | Employee |
| `admin@haleon.example` | Administrator |

Without demo data, set `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` to create the first administrator. Customers register themselves; a new account starts at zero and staff post cash deposits to it.

## Run for development

Requirements: JDK 21, Node.js 22 or later, PostgreSQL 14 or later. Docker is needed for the backend tests.

Start the backend with the variables from `.env.example` in the environment, plus `DB_URL` when the database is not `jdbc:postgresql://localhost:5432/haleon`:

```bash
./mvnw spring-boot:run
```

Start the frontend. It forwards `/api` to `BACKEND_URL`, which defaults to `http://localhost:8080`:

```bash
cd frontend && npm install && npm run dev
```

## Tests

```bash
./mvnw verify
```

```bash
cd frontend && npm run lint && npm run typecheck && npm test
```

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `DB_URL` | local `haleon` database | JDBC address |
| `DB_USERNAME`, `DB_PASSWORD` | required | Database login |
| `JWT_SECRET` | required | Signs access tokens; at least 32 bytes |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:3000` | Origins allowed to call the API directly |
| `REFRESH_COOKIE_SECURE` | `true` | Set to `false` only for Safari on `http://localhost` |
| `REFRESH_COOKIE_PATH` | `/api/auth` | Path of the refresh cookie as the browser sees it |
| `FORWARD_HEADERS_STRATEGY` | `none` | Set to `native` behind a trusted proxy |
| `API_DOCS_ENABLED` | `true` | Set to `false` in production |
| `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_PASSWORD` | empty | First administrator |
| `SPRING_PROFILES_ACTIVE`, `DEMO_PASSWORD` | empty | Demo data |
| `BACKEND_URL` | `http://localhost:8080` | Backend address, read when the frontend is built |

## Production checklist

- Terminate TLS in front of the frontend and keep the backend and database off the public network.
- Generate new secrets and keep them in a secret manager. Never reuse a value that was committed.
- Set `API_DOCS_ENABLED=false`, keep `REFRESH_COOKIE_SECURE=true` and do not enable the `demo` profile.
- Remove the bootstrap administrator variables after the first start.
- Back up the database and test the restore.
- Add rate limiting at the proxy. The application locks an account after repeated failed sign-ins but does not limit requests by address.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [API](docs/API_DOCUMENTATION.md)
- [Database schema](docs/DATABASE_SCHEMA.md)
- [Project audit](docs/PROJECT_AUDIT.md)
- [Implementation plan](docs/IMPLEMENTATION_PLAN.md)
