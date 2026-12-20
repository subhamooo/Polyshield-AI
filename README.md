# PolyShield AI | MERN Security Investigation Workspace

PolyShield AI helps an analyst organize security investigations: record suspicious findings, set severity, track status, add notes and locate past investigations. This assessment version adds a **working MERN application** to the existing PolyShield AI project. The original Python/FastAPI malware-analysis engine remains available as optional, separate legacy source. The assessment workflow does not upload or execute malware, require pretrained models, or rely on Python.

## Core features

- Register and sign in with an email and password; receive an expiring JWT session.
- Create, read, update and delete investigation records stored in MongoDB.
- Assign severity (low, medium, high, critical) and status (open, investigating, resolved).
- Save notes and an optional manually entered legacy scan reference.
- Search by title, notes or reference; filter by severity and status; paginate results.
- View account-specific status counts and API/database availability.
- View optional legacy AI service reachability, without invoking the analysis engine.
- Responsive React dashboard with validation feedback, loading states, and delete confirmation.

## Technologies and architecture

| Layer | Implementation |
| --- | --- |
| Frontend | React 18, Vite, Tailwind CSS, Lucide icons |
| Backend | Node.js 20.19+ (Node 22/24 recommended), Express 5 |
| Database | MongoDB 6/7+ via official Node MongoDB driver |
| Auth and validation | Node crypto scrypt, signed JWT, strict field allowlists, Express rate limiting, Helmet |
| Tests | Node test runner, MongoDB integration tests, Vitest and Testing Library |
| Optional existing AI | Python/FastAPI, ML modules, Redis/Celery; separate service |

```mermaid
flowchart TD
  UI[React investigation workspace] -->|JSON REST API + Bearer JWT| API[Node.js / Express]
  API --> AUTH[Authentication and input validation]
  AUTH --> REPO[MongoDB repository]
  REPO --> DB[(MongoDB: users, investigations)]
  API -. optional health request .-> AI[Existing FastAPI AI service]
  AI -. separate legacy pipeline .-> ML[Python analysis and ML engine]
```

The Express layer owns user registration, login, investigation CRUD, search/filter/pagination and statistics. It is not just a proxy. MongoDB indexes enforce unique emails and support owner-scoped chronological queries. All case queries use the authenticated owner's ID from the token; the client cannot supply or change this ID. Passwords are salted and hashed with scrypt before storage; JWTs have a one-hour validity and are kept in React memory (refresh requires signing in again). The MERN app uses a separate database/account system from the previous FastAPI app.

## Directory structure

```text
PolyShield-AI/
├── frontend/                 # Existing React app + investigation workspace
│   └── src/
│       ├── components/investigations/
│       ├── services/investigations.js
│       └── App.jsx
├── server/                   # Express / Node.js application
│   ├── src/
│   │   ├── index.js          # DB connection + server startup
│   │   ├── app.js            # API routes, auth and error middleware
│   │   ├── repository.js     # MongoDB queries and indexes
│   │   ├── security.js       # Password hashing and JWT
│   │   └── validation.js     # Input and query validation
│   ├── test/                 # Unit and HTTP tests
│   ├── integration/          # Real MongoDB integration test
│   └── .env.example
├── backend/                  # Original Python FastAPI (optional)
├── analysis/, ml/, sandbox/   # Original analysis source (optional)
├── docs/                     # Architecture, verification, demo, Code0 log
└── package.json              # Convenience commands
```

## Installation and execution

### Prerequisites

1. Node.js 20.19+ or current supported Node 22/24; npm.
2. A running local MongoDB Community instance **or** a MongoDB Atlas database. For local setup, install MongoDB and start its service (default port 27017). For Atlas, create a database user with permission to the chosen database, allow your development IP, and copy the connection URI.
3. VS Code; install the mandatory [Code0 extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) before doing the candidate's own development activities.

### Windows PowerShell (recommended)

Unzip the archive, then open the **PolyShield-AI-MERN** folder in VS Code. Run these commands in its terminal:

```powershell
npm run setup
Copy-Item server/.env.example server/.env
$secret = node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
(Get-Content server/.env) -replace '^JWT_SECRET=.*$', "JWT_SECRET=$secret" | Set-Content -Encoding ascii server/.env
```

Open `server/.env` and set `MONGODB_URI` if you use Atlas. For a running local MongoDB, leave `mongodb://127.0.0.1:27017`. Keep the generated JWT secret private.

```powershell
npm run build
npm start
```

Open **http://127.0.0.1:5000**. Express serves the built React application and the application API at the same origin. Register an account, create an investigation and check that it remains after signing out and back in.

### macOS/Linux equivalent

```bash
npm run setup
cp server/.env.example server/.env
node -e "const fs=require('fs');const p='server/.env';fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace(/^JWT_SECRET=.*$/m,'JWT_SECRET='+require('crypto').randomBytes(32).toString('hex')))"
npm run build
npm start
```

### Development mode (two terminals)

Run `npm --prefix server run dev` in one terminal and `npm --prefix frontend run dev` in another. Open http://127.0.0.1:5173. Vite proxies only `/api/mern` to Express by default (port 5000). Keep ports consistent if you customize them.

**Troubleshooting:** if startup fails, verify MongoDB is running or the Atlas credentials/IP access are valid. If port 5000 is occupied, stop the conflicting service or set another port and use its URL. If the UI is missing, run `npm run build` first. If JWT setup fails, regenerate the secret; placeholders are rejected.

## API routes

All paths are under `/api/mern`. Authenticated endpoints use `Authorization: Bearer <token>`.

| Method | Path | Purpose | Authentication |
| --- | --- | --- | --- |
| GET | /health | Database connectivity | No |
| GET | /ai-health | Optional legacy service reachability | No |
| POST | /auth/register | Create account and token | No |
| POST | /auth/login | Sign in and receive token | No |
| GET | /investigations | List, search, filters, status counts | Yes |
| POST | /investigations | Create one investigation | Yes |
| GET | /investigations/:id | Read one investigation | Yes |
| PATCH | /investigations/:id | Update allowed fields | Yes |
| DELETE | /investigations/:id | Delete one investigation | Yes |

Example create body:

```json
{
  "title": "Review attachment metadata",
  "description": "Synthetic example; track follow-up steps.",
  "severity": "high",
  "status": "investigating",
  "scanReference": "DEMO-001"
}
```

List example: `GET /api/mern/investigations?status=open&severity=high&q=attachment&page=1`. Errors use JSON `{"message":"..."}`: 400 invalid input, 401 missing/invalid session, 404 missing or unowned record, 409 duplicate email, 413 oversized body, 429 excessive authentication requests, 500 unexpected failure.

## Demo workflow

1. Register with a test email and password (minimum eight characters).
2. Create a new investigation with harmless metadata and an optional reference.
3. Edit notes and mark it resolved; observe the statistics.
4. Search and filter, then delete a record using the confirmation.
5. Sign out, sign in again and verify retained records.
6. Register a second account; its board should be empty and it must not access the first account's records.

See [demo walkthrough](docs/assessment-demo.md).

### Screenshots from the actual test run

![Investigation dashboard](docs/screenshots/investigation-dashboard.png)

[Sign-in screen](docs/screenshots/sign-in.png) · [Mobile workspace](docs/screenshots/mobile-workspace.png)

## Testing and verification

```powershell
npm test
npm run test:db
```

The first command runs the Express tests against an explicitly in-memory test double and the React tests with mocked API responses. The second runs HTTP workflows against a **real** local MongoDB connection at port 27017 by default, using an isolated random test database which is dropped afterward. To use a separate instance, set `$env:TEST_MONGODB_URI` in PowerShell, or export `TEST_MONGODB_URI` in a Unix shell. Only use a test database server/user authorized to create/drop these isolated databases.

See [verification results](docs/assessment-verification.md) for actual scope and known limitations.

## Code0 usage experience — candidate action required

Code0 is mandatory for this assessment. It was not available in this build environment, so the assessment archive does **not** claim it was used. Install it in VS Code, perform and verify 3–5 real development activities, then fill in the activity log below with actual prompts, changes, tests, outcomes and relevant commit hashes. Replace the pending placeholders before submitting.

[Code0 activity log and suggested practical tasks](docs/CODE0_USAGE.md).

## Known limitations and security boundaries

- The MERN application is a local assessment prototype, not a production security monitoring platform. It stores text metadata—not executable files.
- The Python AI engine is retained but not needed for the assessment. Its scan reference field is manual and **not** verified against FastAPI; MERN and legacy accounts are separate. The optional health check reports only reachability.
- The inherited legacy dashboard tabs are retained for the earlier Python workflows; certain tabs are informational placeholders. The default Express deployment does not expose legacy scan APIs. Do not publicly expose the old scanner or use real malware samples.
- The original models were developed on synthetic fixtures; pretrained model weights are not included in the source ZIP. No real-world malware detection accuracy or production security is asserted.
- JWT is memory-only; refreshing the page requires login. No account recovery, MFA, audit-history retention, or organization/team sharing is implemented.
- Local development is loopback-only. A public deployment needs HTTPS, DB authentication/network controls, hardened secret management, and a separate production review. The legacy Docker configurations are not the assessment startup method.
- Code0 use, personal understanding, and GitHub publishing are candidate responsibilities. No Code0 activity is claimed without evidence.

## Optional legacy AI source

The original Python app, analysis and ML source are preserved. See [historical README](docs/legacy-project-readme.md). For the optional health marker, start the legacy service separately, then set `AI_HEALTH_URL=http://127.0.0.1:8000/api/v1/health` in `server/.env` and restart Express. When intentionally working on the original legacy UI locally, set `$env:ENABLE_LEGACY_AI='true'` before starting Vite (Unix: `ENABLE_LEGACY_AI=true npm --prefix frontend run dev`). The legacy engine and inherited test suite have not been re-run in this assessment update.

## Submission

Review [public repository checklist](docs/PUBLISH_AND_SUBMIT.md). This assessment branch updates the existing public PolyShield AI repository. Its current tree excludes stored runtime inputs and the personal academic report documents; their earlier commits remain in Git history. Do not publish `.env`, local MongoDB data, stored input files or credentials. Review the historical repository contents before submission; if any historical file contains sensitive or unsafe material, remove it through a separately authorized history-cleanup process or publish a clean new repository.
