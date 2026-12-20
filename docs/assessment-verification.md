# Assessment verification record

Verification date: 20 December 2026. Test environment: Node.js v24.24.0, MongoDB Community 7.0.14, React/Vite and a headless Chromium browser. A fresh local test database and fictional investigation metadata were used. No binary samples were opened or executed.

| Verification | Actual result |
| --- | --- |
| Dependency installation (server npm install and frontend npm ci) | Dependencies installed successfully; lockfiles included |
| npm run build | PASS – optimized React build created |
| npm test: Node suite | PASS – 7/7 tests, including a multi-step HTTP workflow with an in-memory test double |
| npm test: React suite | PASS – 6/6 tests (3 existing navigation tests and 3 new investigation UI tests with mocked API responses) |
| npm run test:db | PASS – 1/1 multi-step real MongoDB integration test; unique email index and record persistence across new client connections tested |
| End-to-end browser smoke workflow against the built application and actual Express + MongoDB | PASS – registration, 3 creations, update, status filtering, search, confirmed delete, logout, login and persistence |
| Desktop and mobile visual check | PASS – captured real UI screenshots, checked mobile navigation and no horizontal overflow at 390px |

## Tests exercised

- Registration and normalized email; duplicate email conflict and failed login.
- Salted password hashing, valid/malformed/modified JWTs, refusal to start with placeholder secret.
- Strict field allowlist, rejection of ownership injection, malformed JSON, status/severity and pagination validation.
- CRUD on saved cases, text search (including literal regular-expression characters), status/severity filters and dashboard aggregation.
- Cross-account list/read/update/delete isolation.
- Record retrieval after opening a new MongoDB connection.
- React sign-in, registration, failure message, create/update/delete/logout flows.
- Built browser UI with mobile navigation.

## Findings and fixes during verification

- Browser smoke testing found that the accessible labels for the form selects were ambiguous. Explicit accessible labels were added and the browser flow was rerun successfully.
- Legacy dashboard test's mock health text included a status symbol; the assertion was updated to match the meaningful status text. All six React tests passed on the final run.
- This environment required MongoDB to start without a Unix-domain socket. The normal localhost TCP connection worked and the real database integration test passed.

## What has not been verified

The original Python/FastAPI, machine-learning and sandbox suite, legacy Docker services, live AI service health integration, real-world malware accuracy, Atlas connection, production deployment, and dependency vulnerability/security audit were not tested here. This is not a production security certification. The MERN app and tests can run independently of all of them. Code0 activity is pending actual use by the candidate.

## Screenshot evidence

- [Desktop login](screenshots/sign-in.png)
- [Desktop investigation dashboard](screenshots/investigation-dashboard.png)
- [Mobile workspace](screenshots/mobile-workspace.png)

The screenshots show the local application with the real database connection and invented case records.
