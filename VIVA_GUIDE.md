# LoanLens — Project Evaluation & Viva Guide

## 1. What LoanLens Does
LoanLens is a personal loan analysis and comparison web application built for Indian borrowers. Given a loan amount, annual interest rate, tenure in months, processing fee (`%` or flat `₹`), and other upfront charges, it calculates:
- Monthly **EMI** (Equated Monthly Installment)
- **Total interest** and **total repayment**
- **Upfront charges** and **net disbursed amount** (principal minus upfront fees)
- **Total borrowing cost** (`totalInterest + upfrontCharges`)
- **Effective annual interest rate** (Internal Rate of Return / IRR)
- **Month-by-month amortization schedule**
- **Two-offer comparison** with rule-based insights
- **Prepayment simulation** showing interest and months saved by paying extra each month
- **Persistent saved loan records and user scenarios** stored in MongoDB Atlas

---

## 2. What Real-World Problem It Solves
Lenders frequently advertise an attractive headline interest rate (for example, `11%` instead of `12%`) while charging higher processing fees (`3.5%` instead of `1%`), documentation fees, or insurance deducted upfront. Because fees are deducted from the money disbursed while EMI is charged on the full sanctioned principal, the **true effective cost** can be significantly higher than the advertised rate. LoanLens exposes that hidden cost in rupees and as an effective annual percentage so borrowers can compare offers fairly.

---

## 3. Why the MERN Stack Was Selected
- **MongoDB Atlas (Database)**: Stores flexible loan calculation inputs and server-computed summaries as JSON-like documents without rigid table migrations, with cloud hosting ready for demos.
- **Express.js (Backend Framework)**: Lightweight, fast Node.js framework for building structured REST APIs, validation pipelines, CORS/Helmet security, and centralized error handling.
- **React.js (Frontend Library)**: Component-based UI with hooks and state management makes interactive forms, multi-page navigation, and Recharts visualizations clean and maintainable.
- **Node.js (Runtime)**: Enables JavaScript across the entire stack (CE1, CE2, and FE) plus fast built-in testing (`node --test`).

---

## 4. What CE1, CE2, and FE Contain
- **`CE1/` (Vanilla HTML5, CSS3, JavaScript)**:
  - Standalone multi-tab web app (`index.html`, `css/styles.css`, `js/calculator.js`, `js/api.js`, `js/app.js`, `assets/logo.svg`).
  - Implements EMI calculation, tenure presets, client-side JS validation, proportional borrowing-cost breakdown bar, amortization schedule table, two-offer comparison, and live CRUD integration with CE2 (`/api/calc/*` and `/api/loans`).
- **`CE2/` (Node.js + Express.js + MongoDB Atlas Backend)**:
  - Structured with MVC directories (`config/`, `models/`, `controllers/`, `routes/`, `middleware/`) plus `engine/` (pure financial math), `services/` (validation + orchestration), `utils/`, and `tests/`.
  - Exposes calculation APIs, public `/api/loans` CRUD, JWT cookie authentication (`/api/auth/*`), and user-protected `/api/scenarios` CRUD.
- **`FE/` (React + Vite + Tailwind CSS + Recharts Frontend)**:
  - Modular React SPA organized into `components/`, `pages/`, `services/`, `hooks/`, `context/`, `styles/`, and `utils/`.
  - Includes Landing page, EMI Calculator with charts, Loan Comparison, Prepayment Simulator, Login/Register pages, and protected User Dashboard (`My scenarios`) with open, rename, and delete actions.

---

## 5. How React Components Work
- **Component Hierarchy**: `main.jsx` wraps `App.jsx` inside `BrowserRouter` and `AuthProvider`. `App.jsx` renders `Layout` (shared header/nav/footer) and swaps page components (`Calculator`, `Compare`, `Prepayment`, `Dashboard`, `AuthPage`) via `<Outlet />`.
- **Reusable Components**: `LoanFields.jsx` renders the loan input form across all three calculator pages using controlled inputs (`value` + `onChange` props). `ui.jsx` provides `PageHeader`, `Panel`, `Stat`, `NumberInput`, `Button`, `ErrorBanner`, and `Spinner`. `charts.jsx` wraps Recharts (`PieChart`, `AreaChart`, `LineChart`, `BarChart`).
- **Hooks & State**: `useState` holds form inputs; `useEffect` runs initial calculations and loads saved data; `useAsyncAction` centralizes loading/error/data state; `useAuth` reads the global authentication context.

---

## 6. What REST APIs Are
REST (Representational State Transfer) APIs expose resources over standard HTTP methods and JSON payloads:
- `GET` reads data (`/api/health`, `/api/loans`, `/api/scenarios`, `/api/auth/me`)
- `POST` creates resources or runs stateless calculations (`/api/calc/emi`, `/api/calc/compare`, `/api/calc/prepayment`, `/api/loans`, `/api/scenarios`, `/api/auth/login`)
- `PATCH` / `PUT` updates existing records (`/api/loans/:id`, `/api/scenarios/:id`)
- `DELETE` removes records (`/api/loans/:id`, `/api/scenarios/:id`)

HTTP status codes communicate outcomes cleanly (`200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `404 Not Found`, `409 Conflict`, `500 Internal Server Error`).

---

## 7. How MVC Architecture Works in CE2
- **Model (`CE2/models/`)**: Mongoose schemas (`Loan.js`, `User.js`, `SavedScenario.js`) define document structure, field constraints, and database indexes.
- **View (Consumed by `CE1/` & `FE/`)**: In a decoupled MERN architecture, the backend serves JSON representations while `CE1` and `FE` act as the presentation layer.
- **Controller (`CE2/controllers/`)**: Functions in `calcController.js`, `loanController.js`, `authController.js`, and `scenarioController.js` receive requests from routes, call validation/math services and models, and return formatted JSON responses.
- **Routes (`CE2/routes/`)**: Map URL paths and HTTP verbs to controllers and attach middleware (`requireAuth`).

---

## 8. How MongoDB Atlas Is Connected
1. `CE2/config/env.js` loads `.env` via `dotenv/config` and reads `process.env.MONGO_URI` (falling back to `MONGODB_URI` if set) and `process.env.JWT_SECRET`. Credentials are never hardcoded.
2. `CE2/config/db.js` calls `mongoose.connect(env.mongoUri)`.
3. `CE2/server.js` awaits `connectDb()` before starting `app.listen(env.port)`, ensuring the server fails fast if the database is unreachable.

---

## 9. How EMI, Effective Rate & Prepayment Are Calculated
Implemented as pure functions in `CE2/engine/loanMath.js`:
- **Monthly Rate**: $r = \frac{\text{annualRate}}{12 \times 100}$
- **Standard Reducing-Balance EMI**:
  $$\text{EMI} = \frac{P \cdot r \cdot (1 + r)^n}{(1 + r)^n - 1}$$
  (When $r = 0$, $\text{EMI} = P / n$.)
- **Amortization Schedule**: For each month, `interest = balance * r`, `principalPaid = payment - interest`, `balance = balance - principalPaid`.
- **Effective Annual Rate (IRR)**: Solved via 100 iterations of **bisection** to find the monthly rate $i$ where the present value of all scheduled payments equals `netDisbursed = principal - upfrontCharges`, then annualized as $i \times 12 \times 100$.
- **Prepayment**: Adds `extraMonthly` directly to principal repayment each month, shrinking balance faster and terminating early when balance reaches zero.

---

## 10. How the Frontend Communicates with the Backend
- **CE1 (Vanilla JS)**: Uses the browser's `fetch()` API (`CE1/js/api.js`) to call `http://localhost:5000/api/...` directly, enabled by CE2's CORS configuration (`CE2/app.js`).
- **FE (React)**: Uses a shared Axios instance (`FE/src/services/api.js`) with `baseURL: import.meta.env.VITE_API_URL || '/api'` and `withCredentials: true`. In development, `FE/vite.config.js` proxies `/api` to `http://localhost:5000`, so cookies work seamlessly on the same origin.

---

## 11. How to Demonstrate the Complete Application (Viva Demo Script)
1. **Run Automated Tests**:
   ```powershell
   cd CE2
   npm test
   ```
   Show all unit and HTTP API integration tests passing (including the ₹1,00,000 @ 12% for 12 months textbook EMI = ₹8,884.88).
2. **Start CE2 Backend**:
   ```powershell
   npm run dev
   ```
   Point out `MongoDB connected` and `LoanLens API running on http://localhost:5000`.
3. **Demonstrate CE1 (Vanilla HTML/CSS/JS)**:
   ```powershell
   cd ..\CE1
   npx serve -l 5500 .
   ```
   Open `http://localhost:5500`:
   - Confirm the top-right badge says **CE2 API Connected**.
   - Enter a loan, trigger validation (e.g., negative/empty amount), then calculate and point out **Effective Rate > Advertised Rate** and the **Cost Breakdown Bar**.
   - Switch to **Compare Offers** (`12% + 1% fee` vs `11% + 3.5% fee`) to demonstrate how the lower advertised rate can cost more.
   - Save a loan record and open **Saved Loans** to verify MongoDB Atlas persistence and deletion.
4. **Demonstrate FE (React + Charts + Auth)**:
   ```powershell
   cd ..\FE
   npm run dev
   ```
   Open `http://localhost:5173`:
   - Show Landing page, EMI Calculator with Recharts Donut/Line/Area charts, Offer Comparison, and Prepayment Simulator.
   - Register/Log in (showing `httpOnly` JWT cookie auth), save a scenario, open **My scenarios** (`Dashboard`), rename it, reopen it into the calculator, and delete it.
