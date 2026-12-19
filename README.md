# OpsPulse — Cloud Service Health, Incident & Runbook Tracker

**OpsPulse** is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) application built for Cloud and DevOps teams to track microservice health, manage incidents through a structured triage lifecycle, and link repeatable remediation runbooks.

---

## Core Features & Workflows

- **Operations KPI Dashboard:** Real-time summary of active incidents, P1/P2 critical count, service health ratio (`operational / total`), Mean Time To Resolution (MTTR in minutes), and total runbooks.
- **Incident Lifecycle & Timeline:** Create incidents linked to a service and optional runbook, filter by status/severity/search query, transition states (`open -> investigating -> mitigated -> resolved`) with automatic `resolvedAt` tracking, document root causes, and post auditable timeline updates.
- **Cloud Service Registry:** Register, update, filter, and delete services across `production`, `staging`, and `development` environments with health status (`operational`, `degraded`, `outage`). Prevents accidental deletion (`409 Conflict`) when incidents reference a service.
- **Remediation Runbooks Library:** Create and manage step-by-step recovery playbooks tagged by category (`compute`, `database`, `deployment`, `networking`, `security`) and view runbook checklists directly inside the incident detail drawer.
- **Single-Command Docker Deployment:** Fully containerized with MongoDB 7, Express API, and Nginx-served React SPA with automatic idempotent sample seeding on first boot.

---

## Technologies Used

| Layer | Stack |
| --- | --- |
| **Frontend** | React 19, Vite 6, Lucide Icons, Nginx (production container) |
| **Backend** | Node.js 22+, Express 4, Zod (request validation), Helmet, CORS, Morgan |
| **Database** | MongoDB 7, Mongoose 8 |
| **Testing** | Node.js native test runner (`node:test`), `node:assert/strict`, Supertest |
| **Containers** | Docker, Docker Compose (`mongo`, `server`, `client`) |

---

## Application Architecture

```text
opspulse-mern/
├── docker-compose.yml              # Single-command orchestration (mongo + server + client)
├── docs/
│   ├── architecture.md             # Detailed layered architecture & data model notes
│   └── code0-workflow-guide.md     # Step-by-step Code0 VS Code verification checklist
├── server/
│   ├── Dockerfile
│   ├── src/
│   │   ├── app.js                  # Express app setup (security headers, CORS, routes, errors)
│   │   ├── server.js               # DB connect, auto-seed, HTTP listen, graceful shutdown
│   │   ├── config/                 # Environment & MongoDB connection management
│   │   ├── models/                 # Service, Incident (embedded timeline), Runbook schemas
│   │   ├── validators/             # Zod input validation schemas
│   │   ├── middleware/             # validate, notFound, centralized errorHandler
│   │   ├── services/               # Business logic, integrity checks, MTTR aggregations
│   │   ├── controllers/            # Uniform JSON HTTP handlers
│   │   ├── routes/                 # /api/health, /api/dashboard, /api/services, /api/incidents, /api/runbooks
│   │   └── seed/                   # Idempotent sample DevOps data seeder
│   └── tests/                      # Unit & API validation tests
└── client/
    ├── Dockerfile                  # Multi-stage Vite build -> Nginx reverse proxy
    ├── nginx.conf                  # SPA fallback + /api reverse proxy to backend
    └── src/
        ├── api/client.js           # Fetch wrapper with structured error extraction
        ├── hooks/useToast.js       # Toast notification hook
        └── components/             # Layout, Dashboard, Incidents, Services, Runbooks, Common
```

See [docs/architecture.md](docs/architecture.md) for system topology and data relationships.

---

## Setup & Running the Application

### Option 1: Single-Command Docker Run (Recommended)

**Prerequisites:** Docker Desktop (or Docker Engine + Docker Compose v2).

```bash
docker compose up --build
```

Once healthy:
- **Frontend UI:** http://localhost:3000
- **Backend API:** http://localhost:5000/api/health
- **MongoDB:** `localhost:27017` (persisted via `opspulse_mongo_data` volume)

> On first startup (`AUTO_SEED=true`), the backend automatically seeds realistic services, runbooks, and incidents if the database is empty.

To stop containers:

```bash
docker compose down
```

### Option 2: Local Development (Without Docker for Node)

**Prerequisites:** Node.js 20+ and a running MongoDB instance (`mongodb://127.0.0.1:27017/opspulse`).

1. Install dependencies:
   ```bash
   npm --prefix server install
   npm --prefix client install
   ```
2. Configure environment:
   ```bash
   cp server/.env.example server/.env
   ```
3. (Optional) Seed sample data manually:
   ```bash
   npm run seed
   ```
4. Start backend and frontend in two terminals:
   ```bash
   npm run dev:server
   npm run dev:client
   ```
5. Open http://localhost:5173.

---

## API Endpoints Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API + MongoDB readiness check |
| `GET` | `/api/dashboard` | Aggregated KPIs, severity counts, MTTR |
| `GET` / `POST` | `/api/services` | List/filter or register cloud service |
| `GET` / `PATCH` / `DELETE` | `/api/services/:id` | Get, update, or delete service |
| `GET` / `POST` | `/api/incidents` | List/filter or create incident |
| `GET` / `PATCH` / `DELETE` | `/api/incidents/:id` | Get, update status/root cause, or delete |
| `POST` | `/api/incidents/:id/timeline` | Append timeline note to an incident |
| `GET` / `POST` | `/api/runbooks` | List/filter or create remediation runbook |
| `GET` / `PATCH` / `DELETE` | `/api/runbooks/:id` | Get, update, or delete runbook |

---

## Testing & Known Limitations

### Running Automated Tests

```bash
npm test --prefix server
```

Verified coverage:
- Zod validation schemas (service URL checks, ObjectId format checks, non-empty update rules, runbook steps).
- Pure MTTR calculation helper (`calculateMttrMinutes`).
- Express middleware pipeline (`404` unknown route, `400` structured validation error details, `503` degraded health when DB is disconnected).

### Known Limitations

- **Authentication:** Single-workspace mode without JWT/RBAC user login (designed for quick assessment evaluation; `assignee` and `author` are editable fields).
- **Live Endpoint Polling:** `endpointUrl` is stored as metadata for operations teams and is not actively polled by a background cron worker yet.
- **Database Integration Tests:** Default `npm test` validates schemas, helpers, and Express HTTP error/validation paths without requiring a live MongoDB daemon; full DB persistence is verified against the Dockerized MongoDB container.

---

## Screenshots / Demonstration

> Add screenshots or a short screen recording link after running `docker compose up --build` and opening `http://localhost:3000`:
> - Dashboard & Incident Queue (`docs/screenshots/incidents.png`)
> - Incident Detail Drawer & Runbook Checklist (`docs/screenshots/drawer.png`)
> - Cloud Service Registry (`docs/screenshots/services.png`)

---

## AI Development Experience (Code0 VS Code Extension)

This project was developed with assistance from the **[Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0)** (`frigga.code0`). See [docs/code0-workflow-guide.md](docs/code0-workflow-guide.md) for the exact verification workflow.

> **Action before submission:** Complete the 3–5 Code0 tasks in VS Code and replace the placeholders below with your actual verified observations.

| # | Development Activity | How Code0 Helped | What Was Independently Verified | Final Outcome |
| --- | --- | --- | --- | --- |
| 1 | Incident workflow & timeline trace (`server/src/services/incidentService.js`) | *(Document prompt/assistance used in Code0)* | *(Document manual verification & test check)* | *(Outcome)* |
| 2 | Query/payload validation review (`server/src/validators/`) | *(Document prompt/assistance used in Code0)* | *(Document test/curl check)* | *(Outcome)* |
| 3 | React UI component enhancement (`client/src/components/`) | *(Document prompt/assistance used in Code0)* | *(Document browser & Vite build check)* | *(Outcome)* |
| 4 | Unit & API test expansion (`server/tests/`) | *(Document prompt/assistance used in Code0)* | *(Document `npm test` output)* | *(Outcome)* |
