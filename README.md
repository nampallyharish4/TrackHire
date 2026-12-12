# TrackHire — Job & Internship Application Tracker

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC.svg)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-5-lightgrey.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8-47A248.svg)](https://www.mongodb.com/)

---

## 1. Project Name & Description

**TrackHire** is a full-stack MERN (MongoDB, Express.js, React, Node.js) job and internship application tracking platform built to give job seekers structured visibility over their entire recruiting pipeline.

### The Practical Problem Solved
During an active internship or full-time job search, applicants routinely juggle dozens of applications across company career portals, LinkedIn, referrals, and campus boards. Tracking these in ad-hoc spreadsheets leads to missed recruiter follow-ups, lost status transition history, and no clear sense of response rates or stage bottlenecks.

**TrackHire** replaces scattered spreadsheets with a private, authenticated workspace that enforces structured stage transitions, records an automatic timestamped `statusHistory` audit trail, flags overdue and upcoming follow-ups, and computes real-time pipeline analytics.

---

## 2. Features & Functionality

### Authentication & Security
- **JWT Registration & Login**: Passwords are salted and hashed server-side with `bcryptjs` (10 rounds); stateless JWTs (`jsonwebtoken`) secure all protected routes.
- **Persistent Sessions**: `AuthContext` validates tokens on page load via `GET /api/auth/me` and clears expired credentials cleanly on `401` responses.
- **Strict User Isolation**: Every application read, update, and deletion scopes queries by both `_id` and `req.user.id`, returning `404` for cross-user access attempts.

### Application Management
- **Full CRUD Lifecycle**: Create, view, edit, and delete applications with complete metadata (`company`, `role`, `jobType`, `workMode`, `location`, `status`, `appliedDate`, `followUpDate`, `salaryRange`, `source`, `jobUrl`, `resumeVersion`, and `notes`).
- **6-Stage Pipeline**: `Saved`, `Applied`, `Assessment`, `Interviewing`, `Offer`, and `Rejected`.
- **Automatic Status History Timeline**: Automatically creates an initial entry on creation and appends timestamped entries (with optional custom status notes) only when the status actually changes—editing notes or metadata never creates duplicate history entries.
- **Debounced Search, Filtering & Sorting**: 350ms debounced search across company and role (escaped against regex injection), filters for status, job type, and work mode, sorting by applied date, follow-up date, or recent updates, plus server-driven pagination.
- **Inline Quick Status Updates**: Change any row's pipeline stage directly from the Applications view with instant toast feedback.
- **Slide-Over Detail Drawer**: Inspect full role metadata, clickable validated external job URLs, notes, and the chronological vertical `statusHistory` timeline.

### Analytics & Follow-Ups
- **5 Pipeline KPI Cards**: Total Applications, Active Pipeline (`Applied + Assessment + Interviewing`), Interviews, Offers, and zero-safe Response Rate (%).
- **Interactive Status Distribution Chart**: Responsive Recharts bar chart visualizing counts across all 6 pipeline stages.
- **Smart Follow-Up Alerts**: Separately surfaces **Overdue** follow-ups (highlighted in red for active roles past their due date) and **Upcoming (Next 3 Days)** follow-ups with one-click detail inspection.

### Experience & Accessibility
- **Light & Dark Mode Theme Toggle**: Accessible navbar switch (`role="switch"`) powered by Tailwind `darkMode: 'class'`, persisted in `localStorage` with system-preference detection and zero flash on reload across all pages, charts, modals, and drawers.

### Validation & Error Handling
- **Shared Zod Request Validation**: Validates registration, login, create, and update payloads with clear per-field errors and safe optional field clearing (`followUpDate`, `jobUrl`).
- **Centralized Express Error Middleware**: Standardized `{ success: false, message, errors }` responses for `AppError`, `ZodError` (`400`), invalid MongoDB ObjectIds / `CastError` (`400`), duplicate keys (`409`), JWT failures (`401`), and production-safe `500` fallbacks.

---

## 3. Technologies Used

| Layer | Technologies | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19, Vite 7, React Router DOM 7 | Component UI, build tooling, protected client routing |
| | Tailwind CSS 3.4, Lucide React | Utility-first responsive design and icons |
| | Recharts 3, Axios, React Hot Toast | Pipeline charts, HTTP interceptors, user notifications |
| **Backend** | Node.js (v20+), Express 5 | Layered REST API (`routes -> validators -> controllers -> services -> models`) |
| | Mongoose 8, Zod 4 | MongoDB ODM, compound indexes, aggregation, schema validation |
| | `bcryptjs`, `jsonwebtoken`, `helmet`, `cors`, `morgan` | Password hashing, JWT auth, security headers, logging |
| **Database** | MongoDB (with automatic in-memory fallback when `MONGO_URI` is unset) | Persistent document storage for `users` and `applications` |
| **Testing** | Jest 30, Supertest 7, `node:test` | Automated API integration tests and pure logic unit tests |
| **Dev Tools** | Nodemon, npm Workspaces | Hot-reload backend dev workflow and unified root scripts |

---

## 4. Application Architecture

### ASCII Architecture Diagram
```text
┌──────────────────────────────────────────────────────────┐
│                     Browser (SPA)                        │
│     React 19 + Vite + Tailwind CSS + Recharts + Axios    │
└────────────────────────────┬─────────────────────────────┘
                             │ REST / JSON (Bearer JWT)
                             ▼
┌──────────────────────────────────────────────────────────┐
│                  Express 5 API Server                    │
│        Helmet · CORS · Morgan · Zod · Auth JWT           │
├────────────────────────────┬─────────────────────────────┤
│    /api/auth               │    /api/applications        │
│    auth.controller         │    application.controller   │
│    auth.service            │    application.service      │
└────────────────────────────┬─────────────────────────────┘
                             │ Mongoose ODM (or memory fallback)
                             ▼
┌──────────────────────────────────────────────────────────┐
│                        MongoDB                           │
│            Collections: users, applications              │
│   Indexes: (user, status, appliedDate), (user, followUp) │
└──────────────────────────────────────────────────────────┘
```

### Project Folder Structure
```text
trackhire/
├── client/
│   ├── src/
│   │   ├── api/                 # axios.js, auth.api.js, applications.api.js
│   │   ├── components/          # Navbar, ProtectedRoute, StatsCards, StatusChart,
│   │   │                        # FollowUpPanel, ApplicationModal,
│   │   │                        # ApplicationDetailDrawer, ConfirmDeleteModal
│   │   ├── context/             # AuthContext.jsx, ThemeContext.jsx
│   │   ├── hooks/               # useDebounce.js
│   │   ├── pages/               # LoginPage, RegisterPage, DashboardPage, ApplicationsPage
│   │   ├── utils/               # statusConfig.js, theme.js, theme.test.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── tailwind.config.js
├── server/
│   ├── src/
│   │   ├── config/              # db.js, jwt.js, memoryStore.js, memoryStore.test.js
│   │   ├── controllers/         # auth.controller.js, application.controller.js
│   │   ├── middleware/          # auth.middleware.js, error.middleware.js, validate.middleware.js
│   │   ├── models/              # User.model.js, Application.model.js
│   │   ├── routes/              # auth.routes.js, application.routes.js
│   │   ├── services/            # auth.service.js, application.service.js
│   │   ├── utils/               # AppError.js, asyncHandler.js
│   │   ├── validators/          # auth.validator.js, application.validator.js
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/                   # setup.js, health.test.js, auth.test.js, applications.test.js
│   ├── .env.example
│   └── package.json
├── docs/                        # dashboard.png, dashboard-dark.png, applications.png, modal.png, timeline.png
├── package.json
└── README.md
```

### REST API Endpoints Summary

| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check | Public |
| `POST` | `/api/auth/register` | Register account and issue JWT | Public |
| `POST` | `/api/auth/login` | Authenticate user and issue JWT | Public |
| `GET` | `/api/auth/me` | Retrieve current user profile | Bearer JWT |
| `POST` | `/api/applications` | Create application with initial `statusHistory` | Bearer JWT |
| `GET` | `/api/applications` | List applications (search, filter, sort, pagination) | Bearer JWT |
| `GET` | `/api/applications/stats` | Pipeline KPIs, status breakdown, overdue/upcoming follow-ups | Bearer JWT |
| `GET` | `/api/applications/:id` | Retrieve single application owned by user | Bearer JWT |
| `PATCH` | `/api/applications/:id` | Update fields and append `statusHistory` on status change | Bearer JWT |
| `DELETE` | `/api/applications/:id` | Delete application owned by user | Bearer JWT |

---

## 5. Setup & Installation Instructions

### Prerequisites
- **Node.js** v20+ and **npm**
- **MongoDB** (local MongoDB Community Server or MongoDB Atlas cluster URI)

### Step 1: Clone the Repository
```bash
git clone <your-repo-url>
cd trackhire
```

### Step 2: Install Dependencies
From the project root (installs both `client/` and `server/` workspaces):
```bash
npm install
```
*(Or install independently in `server/` and `client/` with `npm install`.)*

### Step 3: Configure Environment Variables
Copy the example environment files and populate your values:
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

`server/.env`:
```env
NODE_ENV=production
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/trackhire
MONGO_URI_TEST=mongodb://127.0.0.1:27017/trackhire_test
JWT_SECRET=replace-with-a-strong-64-char-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=https://your-frontend-domain.com
REQUIRE_DB=true
REQUIRE_JWT_SECRET=true
```

`client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 6. Instructions to Run the Application

### Option A — Single-Process Production Build (Root)
Builds the React frontend into `client/dist` and serves both the SPA and REST API from Express:
```bash
npm run build
npm start
```
*(Or `npm run dev` to build and start in one command.)*

### Option B — Separate Dev Servers (Recommended for Local Development)
Start the Express API (`http://localhost:5000`):
```bash
cd server
npm run dev
```
Start the Vite frontend (`http://localhost:3000`, with `/api` proxied to `http://localhost:5000`):
```bash
cd client
npm run dev
```

### Production Deployment Checklist (Render / Railway / Cloud Run / VPS)
1. Provision a **MongoDB Atlas** cluster and allow your hosting provider's outbound IPs.
2. Configure environment variables (`NODE_ENV=production`, `PORT`, `MONGO_URI`, a strong `JWT_SECRET`, `CLIENT_URL`, `REQUIRE_DB=true`, `REQUIRE_JWT_SECRET=true`).
3. Set Build Command to `npm install && npm run build` and Start Command to `npm start`.
4. Point platform health checks to `GET /api/health` (returns HTTP `200` with database connectivity status).

### Run Automated Tests
```bash
cd server
npm test
```

---

## 7. Screenshots / Short Demonstration

### Dashboard Overview (Light & Dark Mode)
![TrackHire Dashboard](./docs/dashboard.png)

![TrackHire Dark Mode Dashboard](./docs/dashboard-dark.png)

### Applications Management
![TrackHire Applications Management](./docs/applications.png)

### Add / Edit Application Modal
![TrackHire Add Application Modal](./docs/modal.png)

### Status History Timeline Drawer
![TrackHire Status Timeline Drawer](./docs/timeline.png)

### Live Deployment / Walkthrough
- **Getting Started**: Register a new account via `/register` to open a clean personal workspace (no pre-seeded demo credentials in production).
- **Walkthrough Video**: _Add your Loom / YouTube unlisted walkthrough link here before submission._

---

## 8. AI Development Experience — Using Code0 VS Code Extension

TrackHire was built incrementally using **Code0** across schema design, backend analytics, modular React UI components, edge-case refactoring, and automated API testing. Every AI-generated module was reviewed, tested, and adjusted independently before committing.

### 1. Schema & Zod Validation Layer
- **How Code0 Helped**: Generated the Mongoose `User` and `Application` models with compound indexes (`{ user: 1, status: 1, appliedDate: -1 }` and `{ user: 1, followUpDate: 1 }`), along with initial Zod request validation schemas and middleware.
- **What I Independently Verified / Modified**: Found that `z.date()` rejected JSON ISO date strings sent from HTML `<input type="date">` fields and that `PATCH` requests clearing `followUpDate` or `jobUrl` with `""` failed validation or failed to unset existing values. Added safe date preprocessing (`clearableDateSchema`), normalized `jobType`/`workMode` casing, and verified `passwordHash` used `select: false`.
- **Final Outcome**: Consistent `400` field-level validation responses for malformed payloads while cleanly supporting optional URLs and clearing dates on edits.

### 2. MongoDB Analytics Aggregation
- **How Code0 Helped**: Scaffolded `GET /api/applications/stats` with `$match`/`$group` status aggregation, active pipeline counting, response rate math, and follow-up date range queries.
- **What I Independently Verified / Modified**: Caught a response-rate scaling bug (`0.8` instead of `80%`), verified division-by-zero protection when `nonSavedApplications === 0`, updated `followUps.overdue` to return the full sorted list of overdue application items rather than only a raw count, and verified `/stats` is mounted before `/:id`.
- **Final Outcome**: Accurate KPI metrics, 6-stage breakdown counts defaulting missing stages to `0`, and rich Overdue + Upcoming follow-up alerts.

### 3. Dashboard & Modal React Components
- **How Code0 Helped**: Generated the initial Dashboard layout, Recharts `StatusChart`, `FollowUpPanel`, `ApplicationModal`, `ApplicationDetailDrawer`, and debounced search/filter controls.
- **What I Independently Verified / Modified**: Removed mixed Bootstrap remnants in favor of pure Tailwind CSS, fixed broken relative imports and duplicate `BrowserRouter` nesting, added conditional `statusNote` input when changing status during edits, added a responsive stacked mobile list so action controls never clip on 390px screens, and verified `jobUrl` links enforce `http://` / `https://` schemes.
- **Final Outcome**: Clean, accessible, responsive Tailwind UI with loading skeletons, retryable error states, empty states, and live status timelines.

### 4. Refactoring & Debugging
- **How Code0 Helped**: Helped audit controllers and middleware to standardize `asyncHandler` usage and centralize error formatting across `AppError`, `ZodError`, `CastError`, duplicate keys, and JWT errors.
- **What I Independently Verified / Modified**: Verified `updateApplication` persisted the appended `statusHistory` array instead of dropping it during updates, added explicit 24-character ObjectId validation so invalid IDs always return `400`, enforced a `sortBy` allowlist (`appliedDate`, `followUpDate`, `updatedAt`), and moved JWT signing secret lookup into a shared module without hardcoded secret literals.
- **Final Outcome**: Clean layered backend separation (`routes -> validators -> controllers -> services -> models`) with predictable HTTP status codes across edge cases.

### 5. Automated API Testing
- **How Code0 Helped**: Created Jest and Supertest test scaffolding covering health, authentication, and applications endpoints.
- **What I Independently Verified / Modified**: Replaced a broken test setup referencing an uninstalled memory-server package with a clean `tests/setup.js` supporting `MONGO_URI_TEST` (with automatic `afterEach` collection cleanup and `afterAll` connection teardown) as well as isolated in-memory testing. Added explicit assertions for duplicate email (`409`), wrong password (`401`), invalid ObjectId (`400`), cross-user isolation (`404`), non-duplicating `statusHistory` on note edits, and empty-account stats (`responseRate: 0`).
- **Final Outcome**: All 3 Jest test suites (17 integration tests) and 7 `node:test` unit tests pass reliably with zero open-handle warnings.

---

## 9. Testing Summary & Known Limitations

### Testing Summary
- **Automated Integration Tests (`cd server && npm test`)**: 17 Jest + Supertest tests across `health.test.js`, `auth.test.js`, and `applications.test.js` covering registration (`201`, `409`, `400`), login (`200`, `401`), `/me` (`200`, `401`), CRUD, search/filter/pagination, conditional `statusHistory` updates, clearing optional fields, malformed `jobUrl` and missing required fields (`400`), malformed JSON (`400`), unknown routes (`404`), user isolation (`404`), invalid ObjectIds (`400`), and stats/follow-up analytics.
- **Automated Unit Tests**: 7 `node:test` unit tests across `server/src/config/memoryStore.test.js` and `client/src/utils/theme.test.js` verifying clean empty startup, stats calculation, filtering/pagination, Zod normalization, and theme persistence/toggling.
- **Browser End-to-End Verification**: Verified Login, Register, light & dark mode toggling and persistence across reload, empty & populated Dashboard, Recharts rendering, Overdue + Upcoming Follow-Up alerts, Applications search/filter/sort, inline status change, Add/Edit modal, Detail Drawer status timeline, Delete confirmation, and 390px mobile layout with zero console errors.

### Known Limitations & Intentional Scope Limits
1. **No Gmail / Job Board Auto-Scraping**: Applications are logged manually or via the REST API; email parsing and browser-extension scraping are intentionally out of scope.
2. **No Automated Email / SMS / Push Reminders**: Follow-up reminders are surfaced visually inside the Dashboard Follow-Up Alerts panel (with direct Done/Reschedule actions) rather than via SMTP/cron email delivery.
3. **No Binary PDF Resume Uploads**: Resume versions are tracked as clean version labels (e.g., `v2.4-frontend`) rather than uploading binary PDFs to external object storage.
4. **No OAuth / Email Password Reset**: Authentication uses email + password registration/login with bcryptjs and stateless JWTs; third-party OAuth (Google Sign-In) and email password-reset flows are not included.
5. **Single-User Private Workspaces**: Each workspace is strictly user-scoped (`req.user.id`); real-time multi-user collaboration is out of scope.

---

## License
Distributed under the MIT License. See [LICENSE](./LICENSE) for details.
