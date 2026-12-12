# ChemInject Ops — Lo-Fi Navigable Prototype

Chemical Injection Equipment Management System prototype for a chemical supplier serving onshore oil production Sites.

This is a **front-end demonstration only**. It is not production-ready and does not connect to live systems, industrial equipment, sensors, or customer data.

## Purpose

Demonstrate the user experience and principal workflows described in the project specification deliverables:

- Sales equipment master-data management and replenishment visibility
- Sales and Field Technician tank-to-well association maintenance with business-rule validation
- Field Technician mock sensor reading history and CSV export on Analytics
- Support / Backoffice demo administration and mock data-source connectivity

## Prototype scope and limitations

**In scope**

- Role switching (demo only — not authentication)
- Site selection / Site filter across Dashboard, Analytics and lists
- Site overview, tank and well lists/details
- Sales-only tank and well registration/editing
- Tank-to-well association map with product business rules
- Operational Dashboard with tank level board, threshold attention and 12h fill trend
- Analytics: multi-tank 12h fill chart with 20% threshold line
- Field Technician Analytics tables (mock sensor readings, filters, pagination, CSV export)
- Support Administration: demo users + Data Source Status (Mock) sensor table
- Simulated data freshness banner

**Out of scope**

- Backend, database persistence, real authentication
- Live real-time data integration or industrial control
- Notifications, delivery orders, logistics
- Financial KPIs (revenue, margin, conversion, etc.)
- Predictive analytics / AI
- Real sensor health checks or maintenance scheduling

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

| Demo user        | Role                   | Can do                                                                 |
|------------------|------------------------|------------------------------------------------------------------------|
| Alex Rivera      | Sales                  | Create/edit equipment; associations map; Dashboard; Analytics chart    |
| Jordan Blake     | Field Technician       | Associations map; Analytics chart + sensor reading tables + CSV export |
| Sam Okonkwo      | Support / Backoffice   | Administration (users, mock data-source / sensor status)               |

Current role is always visible in the top bar. Support lands on Administration (no operational Dashboard).

## Screens (current)

### Dashboard (Sales & Field Technician)

- Site filter
- KPI cards (volume, fill, autonomy, injection, consumption, production)
- Attention counts (at/below 20%, approaching, normal)
- **Tank level board** — visual fill vs 20% threshold; click a tank for a mock 12h fill trend
- Tanks at/approaching 20% table and Site-level summary

### Analytics

- Site filter (shared with Dashboard context)
- **Tank fill levels — last 12h** for tanks in the selected Site(s), with a red dashed **20% threshold** line
- **Field Technician only:**
  - Tank operational indicators — mock hourly sensor readings (no Status column), tank filter, scrollable pane, pagination, **Export report** (CSV)
  - Well operational indicators — same pattern for production / estimated consumption

### Associations map

- Diagram-style tank ↔ well links (Sales and Field Technician edit; Support read-only)
- Business-rule validation (max 3 products per well; A and C cannot share a well; same-Site)

### Administration (Support / Backoffice)

- Demo users: change role / active state
- **Data Source Status *(Mock)*** — feed summary plus a mock sensor table (status, last check, next maintenance scheduled)

### Equipment & Sites

- Sites list/detail
- Tanks and Wells lists/details; Sales CRUD

## Main workflows to test

1. **Sales — replenishment attention**  
   Sales → Dashboard → review tank level board / tanks at or approaching 20% → click a tank for 12h trend → open tank detail.

2. **Sales — register a tank**  
   Sales → Equipment → Tanks → Add Tank → save → confirm list update.

3. **Associations map (Sales or Field Technician)**  
   Sales or Field Technician → Associations map → select Site → select a tank → click wells to link/unlink. Try linking Product A tank and Product C tank to the same well (blocked). Try adding a 4th product via a fourth tank (blocked). Verify derived products on well detail.

4. **Field Technician — sensor readings**  
   Field Technician → Analytics → filter Site → review 12h chart → filter tank/well tables → Export report (CSV).

5. **Support — demo access**  
   Support / Backoffice → Administration → change a user role or active state → review Data Source Status (Mock) and sensor connectivity table.

## Mock data

Seed data includes:

- 2 Sites (Site 1 aligned with the challenge diagram naming)
- 6 Tanks (each stores one chemical product: A–D)
- 6 Wells
- Products A, B, C, D (colors match the challenge legend)
- Valid tank-to-well associations (no seeded A+C combination)
- Deterministic mock 12h fill series and hourly sensor readings for Analytics (illustrative only)

Labels such as **Simulated data — no live integration** appear throughout the UI.

Units for volume, production and rates are **illustrative sample units** only (not defined in the challenge).

Injection rate, estimated consumption and autonomy days are **fixed illustrative mock values**. They are not presented as validated formulas.

### Domain model note

Each tank holds one chemical product. Well products are **derived** from linked tanks. The challenge diagram shows Well-1 receiving A and C as a routing illustration; the written business rule forbids A+C on the same well, so the prototype blocks that combination and does not seed it.

### Well / tank CRUD

Sales can create, edit and delete tanks and wells. Sales and Field Technicians maintain associations on the **Associations map** screen (diagram-style pipes). Support / Backoffice remains read-only for associations.

## Known assumptions and open questions

- Same-Site association is enforced (BR-001 interpretation).
- “Approaching 20%” uses a configurable demo planning horizon (7 days), not a confirmed business threshold.
- Injection-rate source/calculation method remains open (FR-009).
- Consumption and autonomy forecasting methods remain open (FR-010, FR-011, BR-008).
- Sensor connectivity / maintenance rows on Administration are illustrative only — not live health checks.
- Support access to full operational data beyond Administration is not defined (Support is redirected away from Dashboard).

## Project structure

```text
src/
  app/                 # App shell wiring, routes, context state
  components/
    layout/            # Sidebar, top bar, page header, site selector
    common/            # Shared UI (metrics, tank visuals, paginated tables, …)
    charts/            # Illustrative charts (12h tank levels, …)
    associations/      # Association diagram
  data/                # Mock dataset and demo users
  features/
    dashboard/
    sites/
    equipment/
    associations/
    analytics/
    administration/
  types/
  utils/               # Formatting, validation, mock history / CSV export
  styles/
```

## Source documents

This prototype follows:

- `01_Project_Deliverables.docx`
- `02_Project_Activities.docx`
- `03_Requirements_and_Business_Rules.docx`
- `Cursor_Prototype_Implementation_Brief.md`

No live integration or backend is implemented.
