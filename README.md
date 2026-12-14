<div align="center">

# LoanLens — The True Cost of Borrowing

**Uncover hidden processing fees, compare personal loan offers fairly, and simulate prepayment savings.**

[![React](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-ESM-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.21-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-Mongoose_8-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![JWT](https://img.shields.io/badge/Auth-JWT_httpOnly_Cookie-000000?logo=jsonwebtokens&logoColor=white)](https://jwt.io/)
[![Recharts](https://img.shields.io/badge/Charts-Recharts_2.15-22B5BF)](https://recharts.org/)
[![Vanilla JS](https://img.shields.io/badge/Vanilla_JS-ES6%2B-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

[Overview](#project-overview) • [Features](#key-features) • [Tech Stack](#technology-stack) • [Architecture](#system-architecture) • [Setup](#installation-and-local-setup) • [API Docs](#api-documentation) • [Math Engine](#loan-calculation-logic) • [Roadmap](#future-roadmap)

</div>

---

## Project Overview

**LoanLens** is a full-stack MERN financial analysis platform built for evaluating personal loans in India. It includes both a **React + Tailwind + Recharts web application (`FE/`)** and a **HTML5 + CSS3 + Vanilla JavaScript client (`CE1/`)**, both powered by a shared **Node.js + Express + MongoDB Atlas MVC backend (`CE2/`)**.

### The Problem Borrowers Face
Lenders routinely advertise an attractive headline interest rate (for example, **11.0% p.a.**) while deducting a higher processing fee (**3.5%**) or upfront documentation/insurance charges from the disbursed loan amount. Because borrowers repay EMI on the full sanctioned principal while receiving less cash upfront, the advertised rate hides the real cost of credit. Similarly, a lower monthly EMI achieved through a longer tenure can significantly increase total interest paid.

### How LoanLens Solves It
- Computes **Total Borrowing Cost** (`Total Interest + Upfront Charges`) alongside **Net Disbursed Amount**.
- Solves the **Effective Annual Interest Rate (IRR)** via bisection so upfront fees are reflected in a single comparable percentage.
- Compares two loan offers side by side with **deterministic, rule-based insights** explaining why a lower advertised rate or lower EMI can still cost more overall.
- Simulates **monthly prepayments** to quantify interest saved and tenure reduction.

---

## Key Features

### Implemented Features

| Category | Capabilities Verified in Codebase |
| --- | --- |
| **EMI & True Cost Calculator** (`FE` & `CE1`) | Calculates monthly EMI, total interest, upfront fee (`%` or flat `₹`), other charges, net disbursed amount, total payable, total borrowing cost, and effective annual rate (IRR). Includes month-by-month amortization schedule with preview/expand toggle. |
| **Two-Offer Loan Comparison** (`FE` & `CE1`) | Side-by-side comparison of Offer A vs Offer B across advertised rate, tenure, EMI, total interest, upfront charges, total borrowing cost, and effective rate. Highlights lower (better) metrics in green and generates plain-language cost insights. |
| **Prepayment Simulator** (`FE` & `CE2`) | Compares scheduled EMI against custom extra monthly principal payments, computes interest saved and months saved, and benchmarks common extra-payment tiers (`₹0`, `₹1,000`, `₹2,500`, `₹5,000`, `₹10,000`). |
| **Interactive Data Visualizations** (`FE`) | Built with Recharts: cost-breakdown donut chart, monthly principal-vs-interest stacked area chart, remaining balance line chart, offer comparison stacked bar chart, and prepayment savings bar chart. |
| **Cost Breakdown Bar** (`CE1`) | Proportional HTML/CSS stacked bar breaking down total outflow into Principal, Interest, and Upfront Charges with INR totals and percentages. |
| **Authentication & Protected Dashboard** (`FE` & `CE2`) | User registration, login, logout, and session check (`/api/auth/me`) using `bcryptjs` password hashing and JWT stored in `httpOnly` cookies, backed by rate limiting (`express-rate-limit`). |
| **Saved Scenarios & Loan Records** (`CE2`) | Authenticated `/api/scenarios` CRUD (list, view, save, rename, delete) for `FE` Dashboard (`My scenarios`), plus public `/api/loans` CRUD for `CE1` (`Saved Loans`) with server-computed metrics. |
| **Input Validation & Testing** (`CE1`, `CE2`, `FE`) | Client-side validation on forms plus authoritative server-side sanitization (`CE2/services/validate.js`), backed by 20 automated `node --test` unit and HTTP API integration tests. |

> **Note on AI Features:** AI-generated loan explanations (`POST /api/ai/explain`) are **planned** for a future release and are not currently implemented in the codebase. Current comparison insights in `CE2/engine/loanMath.js` are generated deterministically using fixed financial rules.

---

## Technology Stack

| Layer | Technologies | Role in LoanLens |
| --- | --- | --- |
| **React Frontend (`FE/`)** | React 19, React Router v7, Vite 6 | Single-page application with client-side routing, protected routes, custom hooks (`useAsyncAction`, `useAuth`), and `/api` dev proxy. |
| **Vanilla Frontend (`CE1/`)** | HTML5, CSS3, Vanilla ES6+ JavaScript | Framework-free multi-tab calculator, comparison tool, and CE2 `/api/loans` client with local calculation fallback. |
| **Backend (`CE2/`)** | Node.js (ESM), Express 4.21 | REST API server following MVC architecture with centralized error handling and pure financial calculation engine. |
| **Database** | MongoDB Atlas, Mongoose 8.9 | Cloud persistence for `User`, `SavedScenario`, and `Loan` collections with indexed queries. |
| **Auth & Security** | `jsonwebtoken`, `bcryptjs`, `cookie-parser`, `helmet`, `cors`, `express-rate-limit` | `httpOnly` JWT cookie authentication, bcrypt password hashing (12 salt rounds), HTTP security headers, multi-origin CORS, and auth rate limiting. |
| **Styling & UI** | Tailwind CSS v4 (`@tailwindcss/vite`), Custom CSS3 | Responsive layouts, consistent navy/brand/amber/emerald design tokens, and `tabular-nums` alignment for financial tables. |
| **Data Visualization** | Recharts 2.15 | Responsive Donut, Stacked Area, Multi-Line, and Bar charts in `FE`. |
| **HTTP Client** | Axios 1.7 (`FE`), Browser `fetch` (`CE1`) | Cookie-enabled API requests (`withCredentials: true`) and structured error extraction. |
| **AI Services** | *Not implemented yet* | Planned future layer (`POST /api/ai/explain`) designed to explain engine outputs without altering calculations. |
| **Dev & Testing** | `nodemon`, `node --test` | Auto-reloading local dev server and built-in Node.js test runner for unit and HTTP integration tests. |

---

## System Architecture

`CE2` decouples HTTP routing, input validation, pure financial math, and MongoDB persistence using an MVC + Service/Engine layout. Both `FE` (via Vite proxy and Axios) and `CE1` (via CORS-enabled `fetch`) consume the same REST API.

```mermaid
flowchart LR
    subgraph Clients
        FE["FE: React 19 + Vite + Recharts\n(localhost:5173)"]
        CE1["CE1: HTML5 + CSS3 + Vanilla JS\n(localhost:5500)"]
    end

    subgraph CE2["CE2: Node.js + Express MVC Backend (localhost:5000)"]
        MW["Middleware\n(Helmet, CORS, Rate Limit, JWT Cookie Auth, Error Handler)"]
        RT["Routes\n(/api/health, /api/calc, /api/loans, /api/auth, /api/scenarios)"]
        CTRL["Controllers\n(calc, loan, auth, scenario)"]
        SVC["Services & Validation\n(validate.js, calcService.js)"]
        ENG["Pure Math Engine\n(engine/loanMath.js)"]
        MOD["Mongoose Models\n(Loan, User, SavedScenario)"]
    end

    DB[("MongoDB Atlas")]

    FE -- "/api (Vite Proxy + Cookies)" --> MW
    CE1 -- "REST JSON (CORS)" --> MW
    MW --> RT --> CTRL
    CTRL --> SVC --> ENG
    CTRL --> MOD --> DB
```

---

## Application Screenshots

No screenshot image files are currently stored in the repository. To display live UI previews here, capture screenshots of the running app, place them in a folder such as `docs/screenshots/`, and replace the placeholders below with Markdown image links (e.g., `![Landing Page](docs/screenshots/landing.png)`).

| Screen | Location / Route | Placeholder |
| --- | --- | --- |
| **Landing Page** | `FE`: `/` | *Add screenshot of hero cost-anatomy illustration and feature overview.* |
| **EMI Calculator** | `FE`: `/calculator` | *Add screenshot showing EMI stats, Donut/Balance/Payment-Split charts, and amortization table.* |
| **Loan Comparison** | `FE`: `/compare` | *Add screenshot of Offer A vs Offer B winner banner, insights, and stacked cost chart.* |
| **Prepayment Simulator** | `FE`: `/prepayment` | *Add screenshot of interest/months saved, balance curves, and strategy table.* |
| **My Scenarios Dashboard** | `FE`: `/dashboard` | *Add screenshot of authenticated summary cards and saved scenario actions (Open / Rename / Delete).* |
| **CE1 Vanilla App** | `CE1`: `index.html` | *Add screenshot of Vanilla JS calculator, proportional cost bar, and Saved Loans tab.* |

---

## Project Folder Structure

```text
LOAN-LENS/
├── CE1/                            # Vanilla HTML, CSS & ES6+ JavaScript version
│   ├── assets/
│   │   └── logo.svg                # Brand mark and favicon
│   ├── css/
│   │   └── styles.css              # Responsive layout, cards, cost bar, and tables
│   ├── js/
│   │   ├── api.js                  # Fetch wrapper for CE2 /health, /calc/*, and /loans CRUD
│   │   ├── calculator.js           # Client-side validation, INR formatting, local fallback math
│   │   └── app.js                  # Tab switching, DOM bindings, schedule & CRUD rendering
│   ├── index.html                  # Multi-tab UI (EMI Calculator, Compare Offers, Saved Loans)
│   └── README.md
│
├── CE2/                            # Node.js + Express + MongoDB Atlas MVC backend
│   ├── config/
│   │   ├── db.js                   # Mongoose connection using MONGO_URI
│   │   └── env.js                  # Env loader, required variable checks, CORS origin list
│   ├── controllers/
│   │   ├── authController.js       # Register, login, logout, current user
│   │   ├── calcController.js       # EMI, comparison, and prepayment handlers
│   │   ├── loanController.js       # Public CRUD handlers for /api/loans
│   │   └── scenarioController.js   # Authenticated CRUD handlers for /api/scenarios
│   ├── engine/
│   │   ├── loanMath.js             # Pure EMI, amortization, IRR effective rate, compare, prepayment
│   │   └── loanMath.test.js        # Financial calculation unit tests
│   ├── middleware/
│   │   ├── auth.js                 # JWT httpOnly cookie parsing and requireAuth guard
│   │   └── errorHandler.js         # 404 handler and centralized JSON error formatter
│   ├── models/
│   │   ├── Loan.js                 # Saved loan record schema with computed summary fields
│   │   ├── SavedScenario.js        # User-owned scenario schema (emi | compare | prepayment)
│   │   └── User.js                 # User schema with unique email and bcrypt hash
│   ├── routes/
│   │   ├── auth.js                 # /api/auth/*
│   │   ├── calc.js                 # /api/calc/*
│   │   ├── loans.js                # /api/loans/*
│   │   └── scenarios.js            # /api/scenarios/*
│   ├── services/
│   │   ├── calcService.js          # Connects validation to loanMath and scenario summaries
│   │   ├── calcService.test.js     # Validation and service unit tests
│   │   └── validate.js             # Type coercion, bounds checks, unknown-key stripping
│   ├── tests/
│   │   └── api.test.js             # HTTP API integration tests using node:test
│   ├── utils/
│   │   ├── asyncHandler.js         # Express async route error forwarder
│   │   └── httpError.js            # HTTP status + field-details error class
│   ├── .env.example                # Safe environment template
│   ├── app.js                      # Express app assembly (Helmet, CORS, rate limit, routes)
│   ├── server.js                   # Connects MongoDB Atlas and starts HTTP server
│   ├── package.json
│   └── README.md
│
├── FE/                             # React 19 + Vite 6 + Tailwind CSS v4 frontend
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/             # Layout, LoanFields, ProtectedRoute, SaveScenario, charts, ui
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # Global authentication state and actions
│   │   ├── hooks/
│   │   │   ├── useAsyncAction.js   # Shared loading/error/data hook for calculator pages
│   │   │   └── useAuth.js          # Re-exported auth context hook
│   │   ├── pages/                  # Landing, Calculator, Compare, Prepayment, Dashboard, AuthPage
│   │   ├── services/
│   │   │   ├── api.js              # Axios instance and user-friendly error mapper
│   │   │   └── loanService.js      # Typed endpoint helpers for calculations and scenarios
│   │   ├── styles/
│   │   │   └── index.css           # Tailwind v4 theme colors, typography, focus & tabular rules
│   │   ├── utils/
│   │   │   ├── format.js           # en-IN currency (₹), compact INR, percentage, tenure formatters
│   │   │   └── loan.js             # Default form values and client-side form validation
│   │   ├── App.jsx                 # React Router route definitions
│   │   └── main.jsx                # Root render with BrowserRouter and AuthProvider
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js              # Vite React + Tailwind plugins and /api proxy
│   ├── package.json
│   └── README.md
│
├── .gitignore
└── README.md
```

---

## Installation and Local Setup

### Prerequisites
- **Node.js** v20+ (required for built-in `node --test` and ESM support) and **npm**
- **Git**
- A **MongoDB Atlas** cluster connection string (or a local MongoDB instance)

### 1. Clone the Repository

```bash
git clone https://github.com/vineetkumar2110/LOAN-LENS.git
cd LOAN-LENS
```

### 2. Configure & Start the Backend (`CE2`)

```bash
cd CE2
npm install
```

Create `.env` from the example template (`copy .env.example .env` on Windows PowerShell, or `cp .env.example .env` on macOS/Linux) and add your MongoDB Atlas URI and a strong JWT secret:

```bash
# Generate a random 96-character hex JWT secret:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Run the backend test suite and start the API server:

```bash
npm test
npm run dev
```

The backend will connect to MongoDB Atlas and listen on `http://localhost:5000`.

### 3. Install & Start the React Frontend (`FE`)

Open a second terminal from the repository root:

```bash
cd FE
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite automatically proxies `/api/*` requests to `http://localhost:5000`.

To create a production bundle:

```bash
npm run build
npm run preview
```

### 4. Run the Vanilla JS Frontend (`CE1`) *(Optional)*

Open a terminal in `CE1/` and serve it over HTTP (required for ES modules):

```bash
cd CE1
npx serve -l 5500 .
```

Open `http://localhost:5500` while `CE2` is running on port `5000`.

---

## Environment Variables

### Backend (`CE2/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `MONGO_URI` | **Yes** | — | MongoDB Atlas connection string (`MONGODB_URI` is also accepted as a fallback). |
| `JWT_SECRET` | **Yes** | — | Secret key used to sign and verify 7-day JWT auth cookies. |
| `PORT` | No | `5000` | HTTP port for the Express server. |
| `CLIENT_URL` | No | `http://localhost:5173` | Comma-separated allowed CORS origins (e.g. `http://localhost:5173,http://localhost:5500`). |
| `COOKIE_SAMESITE` | No | `lax` | Cookie `SameSite` policy (`none` for cross-origin HTTPS deployments). |
| `NODE_ENV` | No | `development` | Set to `production` to enable `trust proxy` and HTTPS-only `secure` cookies. |

Example `CE2/.env.example`:

```dotenv
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/loanlens?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173,http://localhost:5500
COOKIE_SAMESITE=lax
```

### Frontend (`FE/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | `/api` | Set only in production if the React app is hosted on a different origin than `CE2` (e.g. `https://your-api.onrender.com/api`). |

---

## API Documentation

All endpoints are served under `/api` on `CE2` (default `http://localhost:5000`).

### Endpoints Overview

| Method | Endpoint | Description | Auth Required |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Health check returning `{ "ok": true }`. | Public |
| `POST` | `/api/calc/emi` | Calculates EMI, totals, effective rate, and amortization schedule. | Public |
| `POST` | `/api/calc/compare` | Compares Offer A vs Offer B, returns winner and insights. | Public |
| `POST` | `/api/calc/prepayment` | Simulates extra monthly prepayment and compares strategies. | Public |
| `GET` | `/api/loans` | Lists saved loan records (up to 100, newest first). | Public |
| `GET` | `/api/loans/:id` | Fetches a single saved loan record by MongoDB ObjectId. | Public |
| `POST` | `/api/loans` | Validates input, computes true cost on server, and saves a `Loan` document. | Public |
| `PUT` / `PATCH` | `/api/loans/:id` | Updates a saved loan record and recomputes derived cost fields. | Public |
| `DELETE` | `/api/loans/:id` | Deletes a saved loan record by ID. | Public |
| `POST` | `/api/auth/register` | Creates a user account and sets `httpOnly` JWT cookie (`token`). | Public (Rate limited) |
| `POST` | `/api/auth/login` | Verifies credentials and sets `httpOnly` JWT cookie (`token`). | Public (Rate limited) |
| `POST` | `/api/auth/logout` | Clears the authentication cookie. | Public (Rate limited) |
| `GET` | `/api/auth/me` | Returns `{ user }` if authenticated, or `{ user: null }`. | Public (Rate limited) |
| `GET` | `/api/scenarios` | Lists saved scenarios belonging to the logged-in user. | Cookie (`requireAuth`) |
| `GET` | `/api/scenarios/:id` | Fetches one user-owned saved scenario. | Cookie (`requireAuth`) |
| `POST` | `/api/scenarios` | Re-validates inputs, computes server summary, and saves scenario. | Cookie (`requireAuth`) |
| `PATCH` | `/api/scenarios/:id` | Renames or recalculates an existing user-owned scenario. | Cookie (`requireAuth`) |
| `DELETE` | `/api/scenarios/:id` | Deletes a user-owned scenario. | Cookie (`requireAuth`) |

<details>
<summary><strong>Example Requests & Responses</strong> (click to expand)</summary>

#### `POST /api/calc/emi`
Request:
```json
{
  "loan": {
    "principal": 100000,
    "annualRate": 12,
    "months": 12,
    "processingFeeType": "percent",
    "processingFee": 2,
    "otherCharges": 500
  }
}
```

Response (`200 OK`):
```json
{
  "inputs": {
    "loan": {
      "principal": 100000,
      "annualRate": 12,
      "months": 12,
      "processingFeeType": "percent",
      "processingFee": 2,
      "otherCharges": 500
    }
  },
  "result": {
    "emi": 8884.88,
    "upfrontFee": 2000,
    "upfrontCharges": 2500,
    "netDisbursed": 97500,
    "totalInterest": 6618.55,
    "totalPayable": 106618.55,
    "totalBorrowingCost": 9118.55,
    "effectiveRate": 16.9,
    "months": 12,
    "schedule": [
      { "month": 1, "payment": 8884.88, "interest": 1000, "principal": 7884.88, "balance": 92115.12 }
    ]
  }
}
```

#### `POST /api/loans`
Request:
```json
{
  "label": "HDFC Personal Loan",
  "lender": "HDFC Bank",
  "loan": {
    "principal": 500000,
    "annualRate": 12,
    "months": 36,
    "processingFeeType": "percent",
    "processingFee": 2,
    "otherCharges": 0
  }
}
```

Validation Error Response (`400 Bad Request`):
```json
{
  "message": "Please check your inputs",
  "details": {
    "loan.principal": "Loan amount must be between 1000 and 100000000",
    "loan.months": "Tenure (months) must be between 1 and 120"
  }
}
```

</details>

---

## Loan Calculation Logic

All financial calculations reside as pure, deterministic functions in `CE2/engine/loanMath.js` (and are mirrored in `CE1/js/calculator.js` for offline fallback).

### Model Assumptions
1. Fixed annual interest rate with monthly reducing-balance repayments.
2. Processing fees and other upfront charges are deducted from the loan disbursement (`Net Disbursed = Principal - Upfront Charges`), while EMI is computed on the full sanctioned principal.

### Formulas Implemented

- **Monthly Interest Rate ($r$)**:
  $$r = \frac{\text{annualRate}}{12 \times 100}$$

- **Monthly EMI**:
  $$\text{EMI} = \begin{cases} \dfrac{P}{n}, & \text{if } r = 0 \\[8pt] \dfrac{P \cdot r \cdot (1 + r)^n}{(1 + r)^n - 1}, & \text{if } r > 0 \end{cases}$$
  where $P$ is the loan principal and $n$ is the tenure in months.

- **Upfront Charges & Net Disbursed**:
  $$\text{Upfront Fee} = \begin{cases} \text{processingFee}, & \text{if type} = \text{flat} \\ \dfrac{P \times \text{processingFee}}{100}, & \text{if type} = \text{percent} \end{cases}$$
  $$\text{Upfront Charges} = \text{Upfront Fee} + \text{Other Charges}, \qquad \text{Net Disbursed} = P - \text{Upfront Charges}$$

- **Amortization, Totals & Borrowing Cost**:
  For each month $m = 1 \dots n$ while `balance > 0.005`:
  $$\text{interest}_m = \text{balance}_{m-1} \cdot r, \qquad \text{principalPaid}_m = \text{payment}_m - \text{interest}_m$$
  $$\text{Total Interest} = \sum \text{interest}_m, \qquad \text{Total Repayment} = \sum \text{payment}_m$$
  $$\text{Total Borrowing Cost} = \text{Total Interest} + \text{Upfront Charges}$$

- **Effective Annual Interest Rate (IRR)**:
  Solved with 100 iterations of **bisection** to find the monthly rate $i$ satisfying:
  $$\sum_{m=1}^{n} \frac{\text{payment}_m}{(1 + i)^m} = \text{Net Disbursed}, \qquad \text{Effective Annual Rate} = i \times 12 \times 100$$

- **Prepayment Simulation**:
  Adds `extraMonthly` directly to each month's scheduled payment (`payment = EMI + extraMonthly`, capped at `balance + interest`) and compares total interest and months taken against the baseline schedule.

### Worked Example (Verified in `loanMath.test.js`)
For **Principal** = `₹1,00,000`, **Annual Rate** = `12%`, **Tenure** = `12 months`, **Fees** = `₹0`:
- Monthly rate $r = 0.01$
- **Monthly EMI** = `₹8,884.88`
- **Total Interest** = `₹6,618.55`
- **Total Repayment** = `₹1,06,618.55`
- **Effective Annual Rate** = `12.00%` (rises above `12%` as soon as processing fees or other upfront charges are added)

---

## Application Workflow

```mermaid
flowchart TD
    Start([User Opens LoanLens FE or CE1]) --> Choose{Select Tool}

    Choose -->|EMI Calculator| Form1[Enter Principal, Rate, Tenure, Processing Fee & Other Charges]
    Choose -->|Compare Offers| Form2[Enter Offer A & Offer B Terms]
    Choose -->|Prepayment FE| Form3[Enter Loan Terms + Extra Monthly Payment]

    Form1 & Form2 & Form3 --> ClientVal{Client Validation Passes?}
    ClientVal -- No --> ShowErr[Show Inline Field / Banner Error]
    ClientVal -- Yes --> APIReq[POST /api/calc/* to CE2]

    APIReq --> ServerVal{CE2 validate.js Passes?}
    ServerVal -- No --> Http400[400 Bad Request + Field Details]
    ServerVal -- Yes --> Engine[loanMath.js Computes Schedule, Cost & IRR]
    Engine --> Render[Render Stats, Cost Breakdown, Charts & Amortization Table]

    Render --> SaveChoice{Save Result?}
    SaveChoice -->|FE Logged-In User| SaveScenario[POST /api/scenarios -> MongoDB SavedScenario]
    SaveChoice -->|FE Guest| AuthFlow[Register / Login via httpOnly JWT Cookie]
    SaveChoice -->|CE1 User| SaveLoan[POST /api/loans -> MongoDB Loan]
```

---

## Challenges and Engineering Decisions

1. **Isolating the Financial Engine from Framework & DB (`CE2/engine/loanMath.js`)**:
   All financial math is written as pure functions with zero Express or Mongoose imports. Intermediate monthly values stay unrounded (`round2` is applied only on final outputs) to prevent cumulative rounding drift across 120-month schedules, making the module straightforward to unit-test with `node --test`.
2. **Bisection Solver for Effective Rate without External Libraries**:
   Rather than adding heavy financial dependencies, `calculateEffectiveRate` implements a bounded bisection search over the present value of scheduled payments against `netDisbursed`.
3. **Server-Authoritative Validation & Tamper-Proof Persistence**:
   Client-side validation (`CE1/js/calculator.js`, `FE/src/utils/loan.js`) provides immediate UI feedback, while `CE2/services/validate.js` re-coerces types, strips unknown keys (preventing object-injection keys), enforces numeric ranges, and verifies upfront charges do not exceed principal. Both `scenarioController.js` and `loanController.js` recompute summaries on the server before writing to MongoDB.
4. **Cookie-Based JWT Security + Dual-Client CORS (`CE2/middleware/auth.js`, `CE2/app.js`)**:
   Authentication tokens are stored in `httpOnly` cookies rather than `localStorage` to mitigate XSS token theft, paired with `helmet`, `bcryptjs`, and rate limiting on `/api/auth`. In development, `FE` uses Vite's `/api` proxy (same-origin cookies), while `CE2`'s CORS callback allows configured `CLIENT_URL` entries and local dev origins so `CE1` can connect directly.
5. **Centralized Error Handling (`CE2/middleware/errorHandler.js`, `CE2/utils/asyncHandler.js`)**:
   `asyncHandler` forwards async controller rejections into one error middleware that normalizes `HttpError`, Mongoose `ValidationError`, duplicate key (`11000`), invalid `ObjectId` (`CastError`), and malformed JSON errors into consistent `{ message, details }` payloads without leaking stack traces in responses.

---

## Future Roadmap

- [x] Pure financial engine (EMI, amortization schedule, IRR effective rate, offer comparison, prepayment simulator)
- [x] Express MVC backend with MongoDB Atlas persistence (`User`, `SavedScenario`, `Loan`)
- [x] JWT `httpOnly` cookie authentication and protected scenario dashboard
- [x] React + Tailwind + Recharts frontend (`FE/`) and Vanilla HTML/CSS/JS client (`CE1/`)
- [x] Automated calculation, validation, and HTTP API tests (`npm test`)
- [ ] **AI Insights Endpoint (`POST /api/ai/explain`)**: LLM-generated plain-language explanations strictly grounded in the deterministic output of `loanMath.js`
- [ ] **GST on Processing Fees & Upfront Charges**: Configurable 18% GST calculation in validation, math engine, and UI
- [ ] **Lump-Sum Prepayment & Floating-Rate Simulation**: Support one-time prepayments in month $N$ and rate-reset schedules
- [ ] **Multi-Offer Comparison (3+ Loans)** and downloadable **PDF / CSV** amortization reports
- [ ] **Production Deployment & CI**: Deploy `CE2` on Render/Railway, `FE` on Vercel/Netlify, and add automated GitHub Actions test workflows

---

## Author

**Vineet Kumar**  
- GitHub: [@vineetkumar2110](https://github.com/vineetkumar2110)  
- Repository: [https://github.com/vineetkumar2110/LOAN-LENS](https://github.com/vineetkumar2110/LOAN-LENS)

---

## Contributing

Contributions, bug reports, and feature suggestions are welcome:

1. Fork the repository.
2. Create a feature branch (`git checkout -b feat/your-feature`).
3. Ensure `CE2` tests pass (`cd CE2 && npm test`) and `FE` builds cleanly (`cd FE && npm run build`).
4. Commit your changes with clear messages and open a Pull Request.

---

## License

Licensing has not been specified for this repository yet (no `LICENSE` file is present). All rights remain with the author unless a license is explicitly added.
