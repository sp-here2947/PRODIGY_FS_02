# Project memory

## Product intent & audience

- **FOLIO – Employee Management System**: admin-facing HR tool for employee directory, CRUD, departments, dashboard stats, settings.
- Monorepo: `backend/` (FastAPI, complete) + `frontend/` (React). Backend imported from GitHub; frontend was a placeholder and has now been fully implemented (production TypeScript build passes).
- End users: single admin login flow; admin-only usage assumed.

## Brand personality & voice

- Editorial Minimal: elegant, refined, warm — not a generic SaaS dashboard.
- UI copy polished and human (e.g., friendly messages for backend errors like duplicate-email 409).

## Visual design & UX direction

- Palette: sidebar charcoal `#171717`; workspace ivory `#FAF9F6`; cards peach `#F1E7DF`; accent burnt orange `#E66F3D`; borders `#E8E4DE`.
- Typography: **Fraunces** (confirmed) for display + Inter (clean sans) for UI; generous spacing, subtle animations via `motion`.
- Avoid generic blue dashboards, neon colors, excessive gradients.
- Responsive: sidebar becomes mobile drawer; polished on desktop and mobile.
- Patterns: inline field-level 422 errors under inputs; delete confirmation modals; toasts for success/error; shared empty/loading/error primitives; split-screen login; employee detail modal from directory.

## Decisions, constraints & rationale

- Backend is authoritative and off-limits: FastAPI + SQLAlchemy + SQLite, JWT bearer auth, bcrypt; strict server-side validation (name, email, phone, designation, joining date ≤ today) with 422s; duplicate email → 409.
- Endpoints: `POST /api/auth/login` (`access_token`, `expires_in`, admin profile), `POST /api/auth/logout`, `GET /api/auth/me`, `GET/POST /api/employees` (`search`, `department`, `employment_status`, `sort_by` name/joining_date, `sort_order`, `page`, `page_size` — server-side pagination), `PUT/DELETE /api/employees/{employee_id}` (IDs like `FL-EMP-1001`), `GET /api/dashboard`, `GET /api/departments` (fixed six departments).
- Stack: React 19 + TypeScript + Vite + Tailwind 4; no new dependencies added (user approved).
- Reused existing API layer as-is: `src/lib/api.ts` (fetch wrapper, token storage, `ApiError` with field errors), `auth.ts`, `employees.ts`, `src/types/index.ts`.
- Repo: no root `package.json`; run commands in `frontend/`. Vite proxies `/api` → `127.0.0.1:8000`.
- **User-approved decisions**: lightweight built-in routing (no React Router); Fraunces display font.
- Implementation completed: tokens in `index.css` via Tailwind 4 `@theme`; `components/AppLayout.tsx` (charcoal sidebar, logout at bottom, mobile drawer); primitives in `components/` (Button, Form, Modal, Feedback, PageChrome); screens in `src/screens/` (Login, Dashboard, EmployeeDirectory with debounced search/filters/sort/pagination/detail modal, EmployeeForm shared add/edit, Departments with drill-down to pre-filtered directory, Settings); `src/lib/format.ts`; `App.tsx` rewritten with lightweight routing + session boot (validates stored token via `/api/auth/me`; 401 clears token → login) + detail modal; page title in `index.html`.
- Client-side form checks mirror backend rules; inline field errors plus friendly 409 handling.
- Session: access token stored only in existing token storage mechanism; never commit credentials.
- Backend seeds admin account + 40 sample employees on first start (from `.env`).
- Verification method: production TypeScript build (passed, one `useMemo` ternary parse error fixed). No browser testing was possible — manual click-through still recommended.

## Open questions & assumptions

- Manual browser QA of all screens still pending (build verified only).
- Runtime details unverified in a live environment: token expiry/refresh behavior beyond 401 handling, pagination edge cases with backend data.
- Employment status values and department list treated as backend-sourced truth (`GET /api/departments`).