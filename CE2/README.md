# LoanLens — CE2 (Express & MongoDB Atlas Backend)

Node.js + Express.js backend following **MVC architecture** for LoanLens: pure financial calculation engine, input validation, MongoDB Atlas persistence via Mongoose, JWT httpOnly cookie authentication, and RESTful CRUD APIs.

## Folder Structure

```
CE2/
├── config/
│   ├── db.js                 # Mongoose connection to MongoDB Atlas (MONGO_URI)
│   └── env.js                # Environment variable validation and configuration
├── controllers/
│   ├── authController.js     # Register, login, logout, current user
│   ├── calcController.js     # EMI, comparison, and prepayment calculation handlers
│   ├── loanController.js     # CRUD handlers for saved loan records (/api/loans)
│   └── scenarioController.js # Authenticated CRUD handlers (/api/scenarios)
├── engine/
│   ├── loanMath.js           # Pure financial math (EMI, schedule, IRR effective rate, compare, prepayment)
│   └── loanMath.test.js      # Unit tests for financial calculations
├── middleware/
│   ├── auth.js               # JWT cookie verification (requireAuth)
│   └── errorHandler.js       # 404 and centralized JSON error middleware
├── models/
│   ├── Loan.js               # Saved loan record schema with server-computed cost summary
│   ├── SavedScenario.js      # User-scoped saved scenario schema
│   └── User.js               # User account schema with bcrypt password hash
├── routes/
│   ├── auth.js               # /api/auth/*
│   ├── calc.js               # /api/calc/*
│   ├── loans.js              # /api/loans/*
│   └── scenarios.js          # /api/scenarios/*
├── services/
│   ├── calcService.js        # Connects input validation to loanMath engine
│   ├── calcService.test.js   # Unit tests for validation + calculation service
│   └── validate.js           # Strict input parsing & sanitization
├── tests/
│   └── api.test.js           # HTTP API integration tests
├── utils/
│   ├── asyncHandler.js       # Async Express error forwarding wrapper
│   └── httpError.js          # Custom HttpError class with status and field details
├── app.js                    # Express app setup (Helmet, CORS, JSON parser, routes)
├── server.js                 # Database connection and HTTP server entry point
├── .env.example              # Environment variable template
└── package.json
```

## Setup & Run

```powershell
cd CE2
copy .env.example .env
# Edit .env and set MONGO_URI and JWT_SECRET
npm install
npm test
npm run dev
```

The API starts on `http://localhost:5000` by default.

## API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server health check (`{ ok: true }`) |
| `POST` | `/api/calc/emi` | Public | Calculate monthly EMI, effective rate, total cost, and amortization schedule |
| `POST` | `/api/calc/compare` | Public | Compare two loan offers, determine winner, and return rule-based insights |
| `POST` | `/api/calc/prepayment` | Public | Simulate extra monthly prepayments and compare strategies |
| `GET` | `/api/loans` | Public | List saved loan records |
| `GET` | `/api/loans/:id` | Public | Get a single saved loan record by ID |
| `POST` | `/api/loans` | Public | Validate, compute true cost, and save a loan record to MongoDB |
| `PUT` / `PATCH` | `/api/loans/:id` | Public | Update and recompute a saved loan record |
| `DELETE` | `/api/loans/:id` | Public | Delete a saved loan record |
| `POST` | `/api/auth/register` | Public | Create user account (sets httpOnly JWT cookie) |
| `POST` | `/api/auth/login` | Public | Authenticate user (sets httpOnly JWT cookie) |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookie |
| `GET` | `/api/auth/me` | Public | Return current logged-in user or `{ user: null }` |
| `GET` | `/api/scenarios` | Cookie | List saved scenarios for logged-in user |
| `GET` | `/api/scenarios/:id` | Cookie | Fetch one saved scenario |
| `POST` | `/api/scenarios` | Cookie | Save a calculation scenario |
| `PATCH` | `/api/scenarios/:id` | Cookie | Rename or update a saved scenario |
| `DELETE` | `/api/scenarios/:id` | Cookie | Delete a saved scenario |
