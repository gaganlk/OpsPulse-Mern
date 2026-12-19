# OpsPulse Architecture

## Overview

OpsPulse is a containerized **MERN** (MongoDB, Express.js, React.js, Node.js) application designed for Cloud and DevOps teams to track service health, triage incidents through an auditable workflow, and attach repeatable remediation runbooks.

## System Topology

```text
+-------------------+        /api/*         +---------------------+       Mongoose       +------------------+
|  React + Vite UI  | --------------------> |  Express REST API   | -------------------> |    MongoDB 7     |
|  (Nginx :3000)    |                       |  (Node.js :5000)    |                      |  (Storage :27017)|
+-------------------+                       +---------------------+                      +------------------+
```

- **Local Development:** Vite dev server (`:5173`) proxies `/api` requests to the Express server (`:5000`).
- **Docker Compose Production Mode:** Nginx serves the compiled React SPA on `:3000` and reverse-proxies `/api/` to the `server` container on `:5000`.

## Backend Layered Architecture (`server/src`)

1. **`routes/`** — Maps HTTP endpoints to validation middlewares and controller handlers.
2. **`validators/`** — Zod schemas validating request bodies (`createServiceSchema`, `createIncidentSchema`, `createRunbookSchema`, etc.).
3. **`controllers/`** — Thin HTTP handlers wrapped in `asyncHandler` that return uniform `{ success: true, data }` JSON envelopes.
4. **`services/`** — Core business logic:
   - Referential integrity checks (verifying `serviceId` and `runbookId` exist before saving).
   - Automatic incident timeline logging and `resolvedAt` timestamp transitions.
   - Safe deletion guard (`409 Conflict` if deleting a service with linked incidents).
   - Dashboard KPI and MTTR aggregations.
5. **`models/`** — Mongoose schemas with indexes, enum constraints, and embedded `timeline` subdocuments on `Incident`.
6. **`middleware/`** — Centralized `notFound` and `errorHandler` translating Zod errors, Mongoose `CastError`/`ValidationError`, and duplicate key (`11000`) errors into consistent HTTP status codes.

## Data Model Relationships

- **`Service`** `1 --- *` **`Incident`** (`Incident.serviceId`)
- **`Runbook`** `1 --- *` **`Incident`** (`Incident.runbookId`, optional)
- **`Service`** `1 --- *` **`Runbook`** (`Runbook.serviceId`, optional)
