# Project memory

## Product intent & audience

- **FOLIO – Employee Management System**: admin-facing HR tool for managing employees (directory, CRUD, departments, dashboard stats, settings).
- Imported from GitHub; monorepo with `backend/` (FastAPI, complete) and `frontend/` (React placeholder).
- Goal: build a complete, professional frontend integrated with the existing backend; backend must not be rewritten or have endpoints/auth/models altered.
- End users: administrators (single admin login flow).

## Brand personality & voice

- Editorial Minimal: elegant, refined, warm — not a generic SaaS dashboard.
- UI copy should feel polished and human (e.g., friendly error messages from backend like duplicate-email 409).

## Visual design & UX direction

- Palette: sidebar dark charcoal `#171717`; workspace warm ivory `#FAF9F6`; cards soft peach `#F1E7DF`; primary accent burnt orange `#E66F3D`; borders warm grey `#E8E4DE`.
- Avoid: generic blue dashboards, neon colors, excessive gradients.
- Typography: editorial serif display (leaning Fraunces) + clean sans for UI; generous spacing, subtle animations (`motion` lib already available).
- Responsive and polished on desktop and mobile; sidebar collapses to top bar/drawer on mobile.
- 422 field-level errors must surface inline; delete actions need confirmation modals; toast/feedback for actions; empty/loading/error states as shared primitives.

## Decisions, constraints & rationale

- Backend is authoritative and off-limits: FastAPI + SQLAlchemy + SQLite, JWT bearer auth, bcrypt; strict server-side validation (name pattern, email, phone, designation, joining date ≤ today) with per-field 422s; duplicate emails → 409.
- Key endpoints: `POST /api/auth/login` (returns `access_token`, `expires_in`, admin profile), `POST /api/auth/logout`, `GET /api/auth/me`, `GET/POST /api/employees` (query params: `search`, `department`, `employment_status`, `sort_by` name/joining_date, `sort_order`, `page`, `page_size` — server-side pagination), `PUT/DELETE /api/employees/{employee_id}` (IDs like `FL-EMP-1001`), `GET /api/dashboard` (totals, active count, department count, 5 recent hires, department distribution), `GET /api/departments` (fixed six departments).
- Frontend stack fixed: React 19 + TypeScript + Vite + Tailwind 4, `motion`; keep existing setup; no unnecessary dependencies.
- Existing API layer is complete and matches backend — reuse as-is: `src/lib/api.ts` (fetch wrapper, token storage, `ApiError` with field errors), `src/lib/auth.ts`, `src/lib/employees.ts`, `src/types/index.ts`. `App.tsx` is a stub.
- Repo layout note: no root `package.json`; frontend commands run in `frontend/`. Vite proxies `/api` → `127.0.0.1:8000`.
- No mock data as final implementation — all screens fetch from real endpoints.
- Plan: tokens via Tailwind 4 `@theme` in `index.css`; `components/AppLayout.tsx` (charcoal sidebar, logout at bottom); screens under `src/screens/`: Login (split-screen), Dashboard, EmployeeDirectory (debounced search, filters, sortable columns, pagination), shared EmployeeForm (add/edit via route param, mirrors backend validation client-side), DepartmentClassification (counts + drill-down), Settings (profile from `/api/auth/me`); delete confirmation modal; shared UI primitives.
- Session handling: boot validates stored token via `/api/auth/me`; any 401 clears token → login. Store only the access token in existing token storage mechanism; never commit credentials.
- Verify via TypeScript build; backend untouched.

## Open questions & assumptions

- Router choice pending: lightweight built-in view state (recommended, honors no-new-deps rule) vs. React Router.
- Display font pending confirmation: proposed Fraunces.
- Assumed admin-only usage (single admin role); no role-based UI required.
- Employment status values and exact department list come from backend (`GET /api/departments`); frontend treats them as source of truth.