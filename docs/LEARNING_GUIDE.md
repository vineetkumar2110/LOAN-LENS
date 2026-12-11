# How to learn from LoanLens (and make it yours)

You asked for a project you can explain in interviews, not one you just paste. The code here is working and commented, so
treat it as a reference and **rebuild pieces yourself** as you go. Here is a route that works for a beginner.

## Step 0: Get it running, then break it on purpose
Run the API and the website. Change a number in `loanMath.js`, run `npm test`, and watch a test fail. That is how you learn what each part protects.

## Step 1: JavaScript you need (a few days)
Skim these as they show up in the code: `const`/`let`, arrow functions, objects and destructuring (`const { a, b } = obj`),
arrays (`map`, `filter`, `reduce`), template strings, `async`/`await`, and ES modules (`import`/`export`).

## Step 2: The engine (best place to start, it is just maths)
Read `server/src/engine/loanMath.js` top to bottom. Then close it and try to rewrite `calculateEmi` and `buildSchedule` yourself,
using only the test file as your guide. Check with `npm test`.

Questions to answer in your own words:
- Why does the interest part of each payment shrink while the principal part grows?
- Why is the effective rate higher than the advertised rate when there are fees?
- Why is `round2` only applied at the end?

## Step 3: Express and REST
Read in this order: `app.js`, `routes/calc.js`, `services/calcService.js`, `services/validate.js`.
Use the browser's Network tab (or Postman) to send a request to `POST /api/calc/emi` and read the response.
Try sending bad data and see what the validation says.

## Step 4: MongoDB and auth
Read `models/`, then `routes/auth.js` and `middleware/auth.js`.
Be ready to explain: what a hash is, why we never store passwords, what a JWT contains, and why it sits in an httpOnly cookie.

## Step 5: React
Read in this order: `main.jsx`, `App.jsx`, `components/Layout.jsx`, `pages/Calculator.jsx`, `components/LoanFields.jsx`.
Concepts to find in the code: components, props, `useState`, `useEffect`, controlled inputs, conditional rendering (`{result && ...}`),
lists with `key`, React Router (`Routes`, `Link`, `useNavigate`), and context (`AuthContext`).

## Make it yours: exercises, easiest first
1. Change the theme colours in `index.css` and watch the whole app update.
2. Add a "Total payable" line to the comparison table.
3. Add GST (18%) on the processing fee: a new field in `validate.js`, the maths in `analyzeLoan`, tests, then the UI.
4. Add a "Reset" button to the calculator form.
5. Add a lump-sum prepayment (one big payment in month N) to the engine, with tests, then the UI.
6. Add an "Edit name" option to saved scenarios (a new `PATCH` route).
7. Add a third offer to the comparison page.
8. Write the AI explanation endpoint described in the README roadmap.

## Interview questions to practise
- Walk me through what happens from clicking "Calculate" to seeing the charts.
- Why does the server validate input when the form already does?
- How would you test the EMI maths? How do you know it is correct?
- How would you add floating interest rates? What changes in the schedule?
- How would the AI feature avoid making up numbers?
- What would you change before a public launch? (Think: monitoring, input limits, refresh tokens, backups, accessibility.)
