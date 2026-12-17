# QueueLess – Smart Queue Management System

QueueLess replaces physical waiting lines with digital tokens. Customers get a token, watch how many people are ahead of them (the page refreshes itself every 5 seconds) and walk up to the counter when their turn is close. An administrator runs the queue from a dashboard.

**Example:** a college office serves certificates. Student A gets Q001, Student B gets Q002. The admin calls Q001 and Student B sees that the queue has moved.

## Features

**Customer**
- Register / log in (JWT)
- Get a unique token (one active ticket per day)
- My ticket: token number, status, people ahead, estimated wait
- Cancel a waiting token
- Ticket history

**Admin**
- Seeded admin login (no public admin registration)
- Dashboard: waiting / completed / cancelled counts, now serving, next in queue
- "Call next customer" (completes the current token and serves the next)
- Complete or cancel any token, filter the queue list by status

**Smart features**
- Automatic queue position (waiting tokens with a lower number)
- Estimated wait = people ahead × `AVG_SERVICE_MINUTES` (default 5)
- Live updates by polling every 5 seconds (paused while the tab is hidden)
- Daily token reset (new counter document per day, timezone aware)
- Status indicators: Waiting, Serving, Completed, Cancelled

## Tech stack
React 18 + Vite, React Router, Axios, plain CSS · Node.js, Express · MongoDB + Mongoose · JWT, bcryptjs

## Architecture

```
React (Customer / Admin dashboards)
        │  Axios, REST + JSON, JWT in Authorization header
Express  routes → middleware (auth, roles, errors) → controllers → utils
        │  Mongoose
MongoDB  users · tickets · queuecounters
```

```
queueless/
├── backend/
│   ├── config/        DB connection
│   ├── controllers/   auth, ticket, queue, admin business logic
│   ├── middleware/    JWT auth + role guard, central error handler
│   ├── models/        User, Ticket, QueueCounter
│   ├── routes/        endpoint definitions
│   ├── utils/         token counter, queue maths, ApiError, asyncHandler
│   ├── seeds/         admin seed script
│   ├── tests/         unit tests (node:test)
│   └── server.js
└── frontend/src/
    ├── components/ pages/ context/ services/ hooks/
    └── App.jsx, main.jsx, index.css
```

### How duplicate tokens are prevented
Counting existing tickets is unsafe when two people click at once. Instead, a `QueueCounter` document per day is incremented with MongoDB's atomic `$inc`, so every request receives a distinct number. Database indexes enforce the business rules as a second line of defence:

| Rule | Enforced by |
|---|---|
| Token numbers unique per day | unique index `(queueDate, tokenNumber)` |
| One active ticket per customer per day | partial unique index `(userId, queueDate)` where `isActive: true` |
| Only one ticket serving at a time | partial unique index `(queueDate)` where `status: 'serving'` |
| Cancelled/completed tickets can't be called | `callNext` only selects `status: 'waiting'` |

All rules are validated in the backend, not only in the React UI.

## API

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | public | Register customer |
| POST | `/api/auth/login` | public | Login |
| GET | `/api/auth/me` | user | Restore session |
| GET | `/api/queue/status` | public | Now serving + counts |
| POST | `/api/tickets` | customer | Generate token |
| GET | `/api/tickets/my-ticket` | customer | Active ticket with position & wait |
| GET | `/api/tickets/my-history` | customer | Previous tickets |
| PATCH | `/api/tickets/:id/cancel` | customer | Cancel own waiting ticket |
| GET | `/api/admin/dashboard` | admin | Statistics, now serving, next |
| GET | `/api/admin/tickets?status=` | admin | Today's tickets |
| PATCH | `/api/admin/next` | admin | Complete current, call next |
| PATCH | `/api/admin/:id/complete` | admin | Complete the serving ticket |
| PATCH | `/api/admin/:id/cancel` | admin | Cancel a waiting/serving ticket |

Errors use `{ "success": false, "message": "..." }` with proper status codes (400 validation, 401 auth, 403 role, 404, 409 conflict).

## Setup

Prerequisites: Node.js 18+, npm, Git, and a MongoDB Atlas cluster (or local MongoDB).

```bash
git clone <your-repo-url> queueless && cd queueless

# Backend
cd backend
npm install
cp .env.example .env        # then edit MONGO_URI, JWT_SECRET, ADMIN_PASSWORD
npm run seed:admin          # creates the admin account
npm run dev                 # http://localhost:5000

# Frontend (new terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

Log in as admin with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` you put in `.env`. Register normal customers from the sign-up page. Never commit `.env`.

Run unit tests: `cd backend && npm test`.

### Deployment (suggested)
Backend on Render (set the env vars from `.env.example`, `CLIENT_URL` = your frontend URL); frontend on Vercel/Netlify with `VITE_API_URL=https://<backend>/api`.

## Testing checklist
- [ ] Register, log in, wrong password shows an error
- [ ] Customer gets a token; a second token is rejected (409)
- [ ] Two customers get Q001, Q002; the people-ahead count and wait update
- [ ] Admin calls next: Q001 → serving, customer's page switches to "It's your turn"
- [ ] Complete + call next advances to Q002; cancelled tickets are skipped
- [ ] Customer cannot open `/admin`, and customer tokens get 403 on `/api/admin/*`
- [ ] Invalid ids / missing fields return 400, not 500
- [ ] Fire 20 simultaneous `POST /api/tickets` with different users: all numbers are distinct

Automated: `backend/tests` covers token formatting, wait estimation and the daily date rollover.

## Known limitations
- Live updates use 5-second polling, not WebSockets (simpler; not instant).
- Single queue / single counter ("General help desk"); no multiple services.
- Estimated wait assumes a fixed average service time and does not count the customer currently being served.
- No email/SMS notifications, password reset or rate limiting.
- Token history is shown for the logged-in customer only; admin view covers the current day.
- Integration tests against a live database are not included.

## Screenshots

**Landing page**
![Landing page](docs/screenshots/landing.png)

**Customer ticket**
![Customer ticket](docs/screenshots/customer_ticket.png)

**User profile**
![User profile](docs/screenshots/user_profile.png)

## AI development experience – Code0

I used the Code0 VS Code extension while building and testing QueueLess. Three activities are documented below.

### 1. Writing unit tests
- **What I asked Code0:** to write unit tests for the token formatting, wait estimation and daily date rollover utilities.
- **How it helped:** it generated the test cases for those three utilities.
- **What I verified independently:** I ran `npm test` myself and checked that the tests pass.
- **Outcome:** `backend/tests` covers token formatting, wait estimation and date rollover.

![Prompt](docs/screenshots/code0-1-tests-prompt.png)
![Wait estimation tests](docs/screenshots/code0-1-tests-estimatewait.png)
![Date rollover tests](docs/screenshots/code0-1-tests-daterollover.png)
![How to run](docs/screenshots/code0-1-tests-howtorun.png)
![Test run](docs/screenshots/code0-1-tests-verify.png)

### 2. Debugging error handling
- **What I asked Code0:** to review the error handling of the ticket and admin endpoints.
- **How it helped:** it found a TypeError in the cancel flow and a 404 case in complete.
- **What I verified independently:** I reproduced both errors and checked the fixed responses.
- **Outcome:** the endpoints return proper error responses instead of crashing.

![Prompt](docs/screenshots/code0-2-errors-prompt.png)
![Cancel TypeError](docs/screenshots/code0-2-errors-cancel-typeerror.png)
![Complete 404](docs/screenshots/code0-2-errors-complete-404.png)
![Summary](docs/screenshots/code0-2-errors-summary.png)

### 3. Reviewing the polling hook
- **What I asked Code0:** "Review this polling hook for memory leaks, stale state, or requests continuing after the component unmounts or the tab is hidden."
- **How it helped:** it read `usePolling.js` and pointed out that in-flight fetches are not aborted and state could update after unmount. It suggested a `mounted` ref, guards in the refresh and interval callback, and clearing the interval in cleanup.
- **Outcome:** I applied the guards to the `usePolling` hook.

![Prompt](docs/screenshots/code0-3-polling-prompt.png)
![Key changes](docs/screenshots/code0-3-polling-keychanges.png)
![Fix](docs/screenshots/code0-3-polling-fix.png)

## License
MIT
