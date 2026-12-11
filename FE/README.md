# LoanLens — FE (React Frontend)

React 19 + Vite 6 + Tailwind CSS v4 frontend for LoanLens, consuming the **CE2** Express + MongoDB Atlas backend.

## Folder Structure

```
FE/
├── public/
│   └── favicon.svg           # Static icon asset
├── src/
│   ├── components/           # Layout, LoanFields, ProtectedRoute, SaveScenario, charts, ui
│   ├── context/              # AuthContext (JWT httpOnly cookie session state)
│   ├── hooks/                # Custom React hooks (useAuth, useAsyncAction)
│   ├── pages/                # Landing, Calculator, Compare, Prepayment, Dashboard, AuthPage
│   ├── services/             # Axios instance (api.js) and endpoint wrappers (loanService.js)
│   ├── styles/               # Tailwind v4 design tokens and base typography (index.css)
│   ├── utils/                # Indian currency/tenure formatters and client-side form validation
│   ├── App.jsx               # Client-side routes (React Router v7)
│   └── main.jsx              # Application bootstrap
├── index.html
├── vite.config.js            # Dev proxy (/api -> http://localhost:5000)
├── .env.example
└── package.json
```

## Setup & Run

1. Make sure **CE2** is running on `http://localhost:5000`.
2. Install dependencies and start the Vite dev server:

```powershell
cd FE
npm install
npm run dev
```

Open `http://localhost:5173`.

## Production Build

```powershell
cd FE
npm run build
```
