# LoanLens — CE1 (HTML, CSS & Vanilla JavaScript)

Standalone frontend built with semantic **HTML5**, responsive **CSS3**, and modular **Vanilla ES6+ JavaScript** (no React or external CSS frameworks), connected to the **CE2** Express + MongoDB Atlas backend.

## Folder Structure

```
CE1/
├── index.html          # Multi-tab UI: EMI Calculator, Compare Offers, Saved Loans
├── css/
│   └── styles.css      # Responsive styling, design tokens, cost breakdown bar, tables
├── js/
│   ├── api.js          # Fetch client for CE2 (/health, /calc/emi, /calc/compare, /loans)
│   ├── calculator.js   # Client-side validation, INR formatting, and local fallback math
│   └── app.js          # DOM state, event handlers, schedule rendering, and CRUD integration
├── assets/
│   └── logo.svg        # Brand SVG icon and favicon
└── README.md
```

## Features Implemented

1. **EMI Calculator**: Loan amount, annual interest rate, tenure presets (12–60 months) + custom month input, processing fee (`%` or `₹ flat`), and other upfront charges.
2. **True Borrowing Cost Breakdown**: Monthly EMI, total interest, upfront charges, total repayment, net disbursed amount, effective annual rate (IRR), and a proportional visual cost bar.
3. **Amortization Schedule**: Month-by-month principal, interest, payment, and remaining balance table with preview/expand toggle.
4. **Loan Comparison**: Side-by-side Offer A vs Offer B comparison highlighting lower figures, winner summary, and cost-difference insights.
5. **Form Validation**: Client-side range and sanity checks with inline field error messages.
6. **Backend Integration**: Connects to CE2 (`http://localhost:5000/api`) for server-side calculation and persistent MongoDB CRUD (`/api/loans`). Automatically indicates API status and falls back to local math if CE2 is offline.

## How to Run

1. Start the **CE2** backend server (`http://localhost:5000`).
2. Serve `CE1/` over HTTP (ES modules require an HTTP server rather than `file://`):

```powershell
cd CE1
npx serve -l 5500 .
```

Then open `http://localhost:5500` in your browser. (VS Code **Live Server** also works.)
