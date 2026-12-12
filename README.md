# TrackHire — Full-Stack Job Application Tracker & Career Pipeline

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19.0-blue.svg)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC.svg)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-5.1-lightgrey.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-8.x-47A248.svg)](https://www.mongodb.com/)

---

## 1. Project Name & Description

**TrackHire** is a modern, full-stack MERN (MongoDB, Express, React, Node.js) career pipeline and job application tracking platform designed for job seekers who want complete clarity, velocity, and statistical insight over their job search.

### The Practical Problem Solved
Modern job hunting involves managing dozens—sometimes hundreds—of concurrent applications across multiple job boards, companies, interview rounds, and statuses. Job seekers often rely on scattered spreadsheets, Apple Notes, or memory, leading to missed follow-up deadlines, forgotten status updates, and zero visibility into response rates or pipeline bottlenecks. 

**TrackHire** solves this by centralizing the entire application lifecycle into a high-performance, secure dashboard. It automatically tracks status history transitions, surfaces overdue and upcoming follow-ups, computes real-time analytics (such as active pipeline volume and response rates), and provides lightning-fast search, filtering, and pagination.

---

## 2. Features & Functionality

### 🔐 Authentication & Security
- **Secure Registration & Login**: Password hashing using `bcryptjs` (10 salt rounds) and stateless JWT authentication (`jsonwebtoken`) with configurable expiration (default 7 days).
- **Protected Routes**: React router wrappers (`ProtectedRoute`) and backend middleware (`authMiddleware`) verifying user identity on every protected request.
- **Data Isolation**: Multi-tenant data scoping ensures users can only access and modify their own job applications.

### 📋 Application Management
- **Full CRUD Capabilities**: Create, read, update, and delete job applications with comprehensive metadata.
- **Status Pipeline**: Manage applications across 6 distinct stages: `Saved`, `Applied`, `Assessment`, `Interviewing`, `Offer`, and `Rejected`.
- **Automatic Status History Tracking**: Automatically records a timestamped audit trail (`statusHistory`) every time an application changes status, complete with custom status notes.
- **Advanced Filtering & Search**: Instant debounced search (350ms) across company names and job roles, combined with filters for status, job type (`Full-Time`, `Part-Time`, `Contract`, `Internship`), and work mode (`Remote`, `Hybrid`, `Onsite`).
- **Inline Quick Status Updates**: Update an application's stage directly from the data table with instant optimistic UI updates and toast notifications.
- **Detailed Offcanvas Drawer**: View full application details, job URLs, salary ranges, and complete vertical status history timelines.

### 📊 Analytics & Follow-Ups
- **Real-Time KPI Cards**: Total applications, active pipeline count, interviews secured, offers received, and overall response rate.
- **Interactive Status Breakdown Chart**: Responsive bar chart powered by Recharts visualizing distribution across all pipeline stages.
- **Smart Follow-Up Panel**: Automatically categorizes follow-ups into **Overdue** (red/amber alerts for active applications past their follow-up date) and **Upcoming** (next 3 days).

### 🛡️ Validation & Error Handling
- **Robust Zod Validation**: Strict schema validation on both client and server for request bodies and query parameters.
- **Centralized Error Middleware**: Standardized error responses (`{ success: false, message, errors }`) capturing Zod validation errors (400), CastErrors (400), duplicate keys (409), and JWT auth failures (401).

---

## 3. Technologies Used

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19 / Vite | UI library and lightning-fast build tool |
| | Tailwind CSS | Utility-first styling and responsive design |
| | Lucide React | Modern, consistent icon library |
| | Recharts | Responsive data visualization and charts |
| | React Router DOM | Client-side routing and protected views |
| | Axios | HTTP client with request/response interceptors |
| **Backend** | Node.js & Express 5 | REST API server and routing |
| | Mongoose | ODM for MongoDB schema modeling and aggregation |
| | Zod | Runtime schema validation for requests and models |
| | JWT & bcryptjs | Stateless authentication and password security |
| **Database** | MongoDB | Document database for users and applications |
| **Testing** | Jest & Supertest | Automated unit and integration test suites |
| **Dev Tools** | Nodemon & Concurrently | Hot-reloading and concurrent script execution |

---

## 4. Application Architecture

### ASCII Architecture Diagram
```
┌────────────────────────────────────────────────────────┐
│                        Browser                         │
│       React 19 + Vite SPA (Tailwind CSS, Recharts)     │
└───────────────────────────┬────────────────────────────┘
                            │ HTTP / REST (Axios + Bearer Token)
                            ▼
┌────────────────────────────────────────────────────────┐
│                      Express API                       │
│      Node.js Server (Helmet, CORS, Morgan, Zod)        │
├──────────────────────────┬─────────────────────────────┤
│  Auth Routes & Service   │   Application Routes & CRUD │
│  (JWT Sign / Verify)     │   (Aggregation & History)   │
└──────────────────────────┬─────────────────────────────┘
                            │ Mongoose ODM
                            ▼
┌────────────────────────────────────────────────────────┐
│                        MongoDB                         │
│           Collections: users, applications             │
└────────────────────────────────────────────────────────┘
```

### Project Folder Structure
```
E:\Job Application Tracker\
├── client/
│   ├── src/
│   │   ├── api/          # Axios instance & API wrapper modules
│   │   ├── components/   # Navbar, StatsCards, FollowUpPanel, Modals, Drawer
│   │   ├── context/      # AuthContext state management
│   │   ├── hooks/        # Custom hooks (useDebounce)
│   │   ├── pages/        # LoginPage, RegisterPage, DashboardPage, ApplicationsPage
│   │   ├── utils/        # Status configuration & formatters
│   │   ├── App.jsx       # Root router component
│   │   └── main.jsx      # Application entry point
│   ├── index.html
│   ├── package.json
│   └── tailwind.config.js
├── server/
│   ├── src/
│   │   ├── controllers/  # Auth and application route controllers
│   │   ├── middleware/   # Auth, error handling, and Zod validation middleware
│   │   ├── models/       # Mongoose schemas (User, Application)
│   │   ├── routes/       # Express route definitions
│   │   ├── services/     # Business logic and MongoDB aggregation
│   │   ├── utils/        # Custom AppError utility
│   │   ├── app.js        # Express application configuration
│   │   └── server.js     # Server entry point & DB connection
│   ├── test/             # Jest & Supertest automated test suites
│   ├── package.json
│   └── .env.example
└── README.md
```

### REST API Endpoints Summary Table

| Method | Endpoint | Description | Protected |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Register a new user account | No |
| **POST** | `/api/auth/login` | Authenticate user and return JWT | No |
| **GET** | `/api/auth/me` | Retrieve current authenticated user profile | Yes |
| **POST** | `/api/applications` | Create a new job application | Yes |
| **GET** | `/api/applications` | List applications (supports search, filters, pagination, sort) | Yes |
| **GET** | `/api/applications/stats` | Get aggregate pipeline metrics and follow-up analytics | Yes |
| **GET** | `/api/applications/:id` | Get single application by ID | Yes |
| **PATCH** | `/api/applications/:id` | Update application and auto-track status history | Yes |
| **DELETE** | `/api/applications/:id` | Delete an application | Yes |
| **GET** | `/api/health` | API health check endpoint | No |

---

## 5. Setup & Installation Instructions

### Prerequisites
- **Node.js** (v18.0.0 or higher) installed on your machine.
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a connection URI to a MongoDB Atlas cluster.

### Step 1: Clone or Open the Repository
```bash
cd "E:\Job Application Tracker"
```

### Step 2: Install Server Dependencies
```bash
cd server
npm install
```

### Step 3: Configure Server Environment Variables
Copy `.env.example` to `.env` in the `server/` directory:
```bash
cp .env.example .env
```
Ensure your `server/.env` contains:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/trackhire
MONGO_URI_TEST=mongodb://127.0.0.1:27017/trackhire_test
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### Step 4: Install Client Dependencies
```bash
cd ../client
npm install
```

Create a `.env` file inside `client/`:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 6. Instructions to Run the Application

### 1. Start the Backend Development Server
From the `server/` directory:
```bash
npm run dev
```
*(Runs with `nodemon` on `http://localhost:5000`)*

### 2. Start the Frontend Vite Development Server
From the `client/` directory:
```bash
npm run dev
```
*(Runs Vite on `http://localhost:5173`)*

### 3. Run Automated Tests
From the `server/` directory:
```bash
npm test
```
*(Runs Jest integration and unit test suites)*

---

## 7. Screenshots / Short Demonstration

### UI Previews & Documentation Placeholders
> *The following screenshots illustrate the core views of TrackHire when running locally.*

- **Dashboard Overview**: `docs/dashboard.png` *(KPI metric cards, status breakdown bar chart, and upcoming follow-ups panel)*
- **Applications Management**: `docs/applications.png` *(Full responsive table with search bar, filter dropdowns, sorting, and pagination)*
- **Add / Edit Application Modal**: `docs/modal.png` *(Comprehensive form capturing all 21 application fields with inline validation)*
- **Status History Timeline Drawer**: `docs/timeline.png` *(Offcanvas drawer showing job details and vertical audit trail of status transitions)*

### Demo Video / Live Link
- **Live Application**: Hosted locally on `http://localhost:5173` connected to Express API on `http://localhost:5000`.
- **Demo Walkthrough**: *(Link to screen recording / Loom walkthrough demonstrating user registration, application CRUD, real-time analytics aggregation, and inline status updates)*

---

## 8. AI Development Experience — Using Code0 VS Code Extension

Throughout the creation of TrackHire, **Code0** (powered by Claude inside VS Code) acted as an advanced engineering copilot, assisting in architecting, developing, refactoring, and testing the system. Below is a structured breakdown of 5 key development activities.

### 1. Schema & Zod Validation Layer
- **How Code0 Helped**: Designed robust Mongoose schemas (`User` and `Application`) with compound indexes for optimal querying performance (`{ user: 1, status: 1, appliedDate: -1 }`), and built reusable Zod validation schemas for registration, login, and application payloads.
- **What I Independently Verified / Modified**: Verified that `jobUrl` validation correctly handled empty string inputs as optional without triggering URL regex failure, and ensured that `statusHistory` subdocuments automatically initialize upon application creation.
- **Final Outcome**: A type-safe validation and database model layer that rejects malformed payloads with descriptive 400 validation errors before database execution.

### 2. MongoDB Analytics Aggregation
- **How Code0 Helped**: Architected the complex MongoDB aggregation pipeline for `GET /api/applications/stats`, computing status distribution counts across all 6 pipeline stages, active pipeline volume, response rates, and date-range-filtered overdue/upcoming follow-ups.
- **What I Independently Verified / Modified**: Verified date calculations for `todayStart` (midnight) and `threeDaysFromNow` to ensure timezone-safe query accuracy, and ensured statuses with zero counts were properly initialized in the response object.
- **Final Outcome**: An instant, high-performance analytics endpoint powering real-time KPI metrics and charts on the dashboard.

### 3. Dashboard & Modal React Components
- **How Code0 Helped**: Scaffolded modular React components including `StatsCards`, `StatusChart` (using Recharts), `FollowUpPanel`, and the comprehensive `ApplicationModal` form handling both creation and editing modes.
- **What I Independently Verified / Modified**: Integrated custom debounce hooks (350ms) into the search input to prevent API request flooding during rapid typing, and wired Axios interceptors for automatic Bearer token injection and 401 redirect handling.
- **Final Outcome**: A responsive, polished, and intuitive user interface built with Tailwind CSS and Lucide icons providing seamless state synchronization.

### 4. Refactoring & Debugging
- **How Code0 Helped**: Identified and resolved route ordering conflicts (ensuring `/api/applications/stats` was defined before `/:id` parameters to prevent routing collisions), fixed controller/service parameter binding (`req.user.userId`), and standardized error handling middleware.
- **What I Independently Verified / Modified**: Tested edge cases such as invalid MongoDB ObjectIds throwing proper 400 CastErrors instead of 500 server crashes, and verified optional field clearing behavior on PATCH requests.
- **Final Outcome**: A bulletproof backend architecture with centralized error handling and clean separation of concerns across models, validators, services, and controllers.

### 5. Automated API Testing
- **How Code0 Helped**: Set up the testing infrastructure using Jest and Supertest, creating test setup utilities and test suites covering authentication, CRUD operations, status history appending, and user isolation.
- **What I Independently Verified / Modified**: Ran test suites locally (`npm test`), verified database cleanup between test runs, and confirmed test assertions for status codes (201, 200, 401, 409).
- **Final Outcome**: A reliable automated test suite ensuring high code quality and regression prevention.

---

## 9. Testing Summary & Known Limitations

### Testing Summary
- **Automated Testing**: Jest and Supertest test suites covering server health checks, user registration, authentication login, token validation (`/api/auth/me`), and application CRUD workflows.
- **Manual End-to-End Testing**: Fully tested registration and login flows, creating applications with rich metadata, filtering and pagination across large datasets, inline quick status updates with automatic `statusHistory` logging, and viewing real-time analytics on the dashboard.

### Known Limitations & Intentional Scope Limits
1. **No Gmail / LinkedIn Auto-Scraping**: TrackHire is designed for manual and API-driven entry; automated email scraping or browser extension DOM scraping is outside the MVP scope.
2. **No Automated Email Reminders**: Follow-up tracking is displayed visually in-app via the smart dashboard panel rather than sending automated push emails or SMS notifications.
3. **No PDF Resume File Uploads**: Resume versions are tracked as string identifiers (e.g., `"Software Engineer Resume v2.pdf"`) rather than hosting binary file uploads on cloud storage buckets like AWS S3.

---

## License
Distributed under the MIT License. See `LICENSE` for more information.

Co-Authored-By: Claude Code <noreply@anthropic.com>
Co-Authored-By: Code-Zero <codezero@frigga.cloud>
