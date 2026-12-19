# Code0 VS Code Extension Guide (Before Final Submission)

Frigga Cloud Labs requires using the **Code0 VS Code Extension** (`frigga.code0`) during development and documenting **3–5 real development activities** where you used it, what you independently verified, and the final outcome.

## Setup

1. Open `opspulse-mern` in VS Code.
2. Install the **Code0** extension:
   - Marketplace link: `https://marketplace.visualstudio.com/items?itemName=frigga.code0`
3. Run the 4 suggested activities below using Code0, test each result yourself, and update the **AI Development Experience** table in `README.md` with your real observations.

## Suggested 4 Activities to Perform with Code0

### Activity 1 — Understand & Explain Backend Architecture
- **Where:** `server/src/app.js`, `server/src/services/incidentService.js`, `server/src/middleware/errorHandler.js`
- **Action with Code0:** Ask Code0 to trace the request lifecycle for `PATCH /api/incidents/:id` (from route -> Zod validation -> service -> Mongoose -> error handler).
- **What to Verify Independently:** Confirm that transitioning `status` to `"resolved"` sets `resolvedAt`, appends an entry to `timeline`, and clears `resolvedAt` if reopened.

### Activity 2 — Extend API Filtering or Validation
- **Where:** `server/src/services/incidentService.js` and `server/src/validators/incidentValidator.js`
- **Action with Code0:** Use Code0 to review query parameter validation (e.g., adding Zod validation for `GET /api/incidents` query filters `status` and `severity`) or add a new endpoint such as `GET /api/services/:id/incidents`.
- **What to Verify Independently:** Run `npm --prefix server test` and test invalid query params with `curl` or the UI.

### Activity 3 — Refactor / Enhance a React Component
- **Where:** `client/src/components/Incidents/IncidentDetailDrawer.jsx` or `client/src/components/Dashboard/KpiGrid.jsx`
- **Action with Code0:** Ask Code0 to add a quick "Resolve Incident" one-click action or severity breakdown pill inside `KpiGrid.jsx`.
- **What to Verify Independently:** Build the frontend (`npm --prefix client run build`) and verify the change live in the browser at `http://localhost:3000`.

### Activity 4 — Add or Expand Automated Tests
- **Where:** `server/tests/validators.test.js` and `server/tests/api.test.js`
- **Action with Code0:** Use Code0 to generate additional edge-case tests (e.g., `updateIncidentSchema` partial update validation, `calculateMttrMinutes` with unsorted dates).
- **What to Verify Independently:** Run `npm --prefix server test` and confirm every test passes without skipped assertions.
