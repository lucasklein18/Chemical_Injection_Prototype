# ChemInject Ops — Lo-Fi Navigable Prototype

Chemical Injection Equipment Management System prototype for a chemical supplier serving onshore oil production Sites.

This is a **front-end demonstration only**. It is not production-ready and does not connect to live systems, industrial equipment, or customer data.

## Purpose

Demonstrate the user experience and principal workflows described in the project specification deliverables:

- Sales equipment master-data management and replenishment visibility
- Field Technician tank-to-well association maintenance with business-rule validation
- Support / Backoffice demo administration

## Prototype scope and limitations

**In scope**

- Role switching (demo only — not authentication)
- Site selection and Site overview
- Tank and well lists/details
- Sales-only tank registration/editing
- Tank-to-well association workflow with product rules
- Operational and Sales dashboards / analytics
- Simulated data freshness indicators

**Out of scope**

- Backend, database persistence, real authentication
- Live real-time data integration
- Notifications, delivery orders, logistics
- Financial KPIs (revenue, margin, conversion, etc.)
- Predictive analytics / AI
- Industrial control commands

Refreshing the browser resets in-memory demo changes.

## Technology stack

- React 19 + TypeScript
- Vite
- React Router
- Lucide icons
- Recharts (illustrative charts only)
- Global CSS

## Prerequisites

- Node.js 18+ (recommended 20+)
- npm 9+

## Installation

```bash
cd chemical-injection-prototype
npm install
```

## Local run

```bash
npm run dev
```

Open the URL shown in the terminal (typically `http://localhost:5173`).

Production build check:

```bash
npm run build
npm run preview
```

## Demo roles

Use the **Demo role** switcher in the top bar:

| Demo user        | Role                   | Can do                                              |
|------------------|------------------------|-----------------------------------------------------|
| Alex Rivera      | Sales                  | Create/edit equipment; view dashboards & analytics  |
| Jordan Blake     | Field Technician       | Create/update tank-to-well associations & products  |
| Sam Okonkwo      | Support / Backoffice   | Administration (users, simulated feed status)       |

Current role is always visible in the top bar.

## Main workflows to test

1. **Sales — replenishment attention**  
   Sales → Dashboard → review tanks at/approaching 20% → open tank detail.

2. **Sales — register a tank**  
   Sales → Equipment → Tanks → Add Tank → save → confirm list update.

3. **Field Technician — associations map**  
   Field Technician → Associations map → select Site → select a tank → click wells to link/unlink. Try linking Product A tank and Product C tank to the same well (blocked). Try adding a 4th product via a fourth tank (blocked). Verify derived products on well detail.

4. **Support — demo access**  
   Support / Backoffice → Administration → change a user role or active state → review simulated data-source status.

## Mock data

Seed data includes:

- 2 Sites (Site 1 aligned with the challenge diagram naming)
- 6 Tanks (each stores one chemical product: A–D)
- 6 Wells
- Products A, B, C, D (colors match the challenge legend)
- Valid tank-to-well associations (no seeded A+C combination)

Labels such as **Simulated data — no live integration** appear throughout the UI.

Units for volume, production and rates are **illustrative sample units** only (not defined in the challenge).

Injection rate, estimated consumption and autonomy days are **fixed illustrative mock values**. They are not presented as validated formulas.

### Domain model note

Each tank holds one chemical product. Well products are **derived** from linked tanks. The challenge diagram shows Well-1 receiving A and C as a routing illustration; the written business rule forbids A+C on the same well, so the prototype blocks that combination and does not seed it.

### Well / tank CRUD

Sales can create, edit and delete tanks and wells. Field Technicians maintain associations on the **Associations map** screen (diagram-style pipes).

## Known assumptions and open questions

- Same-Site association is enforced (BR-001 interpretation).
- “Approaching 20%” uses a configurable demo planning horizon (7 days), not a confirmed business threshold.
- Tank-to-product master mapping is not defined; Sales volume views aggregate by Site, not by product on tanks.
- Injection-rate source/calculation method remains open (FR-009).
- Consumption and autonomy forecasting methods remain open (FR-010, FR-011, BR-008).
- Support access to operational data beyond a minimal demo overview is not defined.

## Project structure

```text
src/
  app/                 # App shell wiring, routes, context state
  components/
    layout/            # Sidebar, top bar, page header, site selector
    common/            # Shared UI primitives
    charts/            # Illustrative charts
  data/                # Mock dataset and demo users
  features/
    dashboard/
    sites/
    equipment/
    associations/
    analytics/
    administration/
  types/
  utils/
  styles/
```

## Source documents

This prototype follows:

- `01_Project_Deliverables.docx`
- `02_Project_Activities.docx`
- `03_Requirements_and_Business_Rules.docx`
- `Cursor_Prototype_Implementation_Brief.md`

No live integration or backend is implemented.
