# Policy Renewal Planner

A sample-data full-stack project by **Venkata Lakshmi Kothapalli** — Full Stack Developer (United States). Contact: vlakshmik1106@gmail.com

> Sample/fake data only. Illustrative planning tool — **not insurance advice and not a quote**. No real insurer, customer, or proprietary data.

## What it does
Tracks six sample policies approaching renewal and turns raw dates/premiums into a plan:
- **Urgency bands** from days-to-renewal and grace period: due within 7/30/60 days, later, overdue-in-grace, lapsed-risk.
- **Premium-change impact**: monthly/annual change in integer cents plus percent change (decreases shown honestly).
- **Readiness checklist** (6 items) with progress percent and missing items.
- **Options comparison**: renew as-is, ±20% coverage with illustrative proportional premiums, and a "compare alternatives" option that deliberately invents **no** fake quote.
- **Recommended actions** (autopay off, ≥10% premium jump, grace/lapse warnings, next checklist steps).
- **Decision tracking** with an enforced status flow: `planned → reviewing → decided → completed` (a note is required to mark decided).

## Tech stack (actual stack only)
React.js, TypeScript, JavaScript, HTML5, CSS3, Node.js REST API, WCAG accessibility (labelled content, `aria-live` summary, urgency as text not colour alone), Jest/React Testing Library/Playwright-ready structure with zero-install Node tests included. MySQL/SQL Server are the natural persistence step (in-memory store here, stated honestly).

## Architecture / flowchart
```mermaid
flowchart LR
  A[Sample policies<br/>dates · premiums · checklist] --> B[Renewal engine<br/>lib/renewal.js]
  B --> C[Urgency band + premium impact]
  C --> D[Readiness + recommended actions]
  D --> E[Options comparison]
  E --> F[Decision via REST API<br/>planned → reviewing → decided → completed]
```
Diagram image: [`docs/architecture.svg`](docs/architecture.svg)

## API
| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/policies?asOf=2026-12-23` | All policies analyzed + summary, sorted by renewal |
| GET | `/api/summary` | Totals, urgency counts, next renewal |
| GET | `/api/policies/:id` | One analyzed policy |
| POST | `/api/policies/:id/decision` | Update status/checklist/note (400 with per-field errors) |

## Run it (zero install)
```bash
node server/server.js   # http://localhost:3020
npm test                # 13 Node tests
```
The React/TypeScript source is in `src/`; `public/index.html` is a zero-install demo over the same API.

## Honest limits
In-memory data (resets on restart), illustrative ±20% premium scaling (real pricing is not linear), sample grace periods, no real quotes/underwriting/taxes. Dates use an injectable `asOf` so tests are deterministic.
