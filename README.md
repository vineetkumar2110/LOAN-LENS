# LoanLens — The True Cost of Borrowing

A full-stack **MERN** application designed for personal loans in India that reveals the **true cost of borrowing**: monthly EMI, total interest, processing fees, upfront charges, effective annual interest rate (IRR), side-by-side loan comparison, and prepayment savings.

## Repository Structure (Faculty Evaluation Layout)

```
LOAN-LENS/
├── CE1/                  # Vanilla HTML5, CSS3 & ES6+ JavaScript version
│   ├── index.html
│   ├── css/styles.css
│   ├── js/               # api.js, calculator.js, app.js
│   ├── assets/logo.svg
│   └── README.md
├── CE2/                  # Node.js + Express.js + MongoDB Atlas MVC backend
│   ├── config/           # db.js, env.js
│   ├── controllers/      # authController, calcController, loanController, scenarioController
│   ├── models/           # Loan, SavedScenario, User (Mongoose schemas)
│   ├── routes/           # auth, calc, loans, scenarios
│   ├── middleware/       # JWT cookie auth & centralized error handler
│   ├── engine/           # Pure financial math engine & unit tests
│   ├── services/         # Input validation & calculation orchestration
│   ├── tests/            # HTTP API integration tests
│   ├── app.js / server.js
│   ├── .env.example
│   └── README.md
├── FE/                   # React 19 + Vite 6 + Tailwind CSS v4 + Recharts frontend
│   ├── public/
│   ├── src/
│   │   ├── components/   # Layout, LoanFields, charts, SaveScenario, ProtectedRoute, ui
│   │   ├── context/      # AuthContext
│   │   ├── hooks/        # useAuth, useAsyncAction
│   │   ├── pages/        # Landing, Calculator, Compare, Prepayment, Dashboard, AuthPage
│   │   ├── services/     # Axios client & loan/scenario service functions
│   │   ├── styles/       # Tailwind theme tokens & base CSS
│   │   └── utils/        # Indian formatting & client-side validation
│   └── README.md
├── docs/
│   └── LEARNING_GUIDE.md
├── VIVA_GUIDE.md         # Project evaluation & viva preparation guide
├── .gitignore
└── README.md
```

## Key Features

- **EMI & True Cost Calculator**: Computes monthly EMI, total interest, upfront charges (percentage or flat processing fee + other charges), net disbursed amount, total payable, effective annual rate via IRR bisection, and month-by-month amortization schedule.
- **Offer Comparison**: Compares two loan offers side by side, highlights the cheaper option on total borrowing cost, and produces rule-based plain-language insights explaining hidden fee traps.
- **Prepayment Simulator (FE & CE2)**: Shows how extra monthly payments shorten loan tenure and reduce total interest across multiple strategies.
- **Persistent Storage & Auth (MongoDB Atlas)**:
  - Public `/api/loans` CRUD for CE1 and direct API usage.
  - JWT `httpOnly` cookie authentication (`/api/auth/*`) and user-scoped `/api/scenarios` CRUD for FE dashboard persistence.

## Quick Setup & Run Commands (Windows PowerShell)

### 1. Start CE2 Backend (Port 5000)

```powershell
cd CE2
copy .env.example .env
# Edit .env with your MongoDB Atlas MONGO_URI and a random JWT_SECRET
npm install
npm test
npm run dev
```

### 2. Start FE React App (Port 5173)

```powershell
cd FE
npm install
npm run dev
```

Open `http://localhost:5173`. Vite automatically proxies `/api` requests to `http://localhost:5000`.

### 3. Start CE1 Vanilla App (Port 5500)

```powershell
cd CE1
npx serve -l 5500 .
```

Open `http://localhost:5500` while CE2 is running on port 5000.

## Architecture Overview

1. **Pure Engine (`CE2/engine/loanMath.js`)**: Deterministic financial functions isolated from Express and MongoDB so calculations are easy to unit-test and never tampered with.
2. **Server-Side Validation (`CE2/services/validate.js`)**: Converts inputs, enforces numeric bounds, drops unknown fields, and prevents upfront charges from exceeding principal.
3. **MVC Layer (`CE2/models/`, `CE2/controllers/`, `CE2/routes/`)**: Separates database schemas, request handling, and route mapping cleanly.
4. **Dual Frontends (`CE1/` and `FE/`)**: Both the vanilla JS app and the React SPA consume the same CE2 REST APIs.
