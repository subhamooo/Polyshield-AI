# Assessment demonstration (2–3 minutes)

This demonstration uses fake investigation metadata only; no malware or executable files are required.

1. Open the app at http://127.0.0.1:5000 and register a test account. Explain that the Express API validates input, hashes the password and creates a MongoDB user.
2. Create an investigation: **Review attachment metadata**, severity High, status Investigating, reference DEMO-001. Explain that React sends JSON and the JWT; Express adds the owner ID and persists it.
3. Add a second record, then filter by severity or status. Explain the database query and status-count aggregation.
4. Update the first record to Resolved; show the dashboard count change. Search using the reference. Delete the second record and confirm.
5. Sign out and back in. Verify the first record remains. Use a second account to show owner isolation.
6. Explain the legacy FastAPI code exists separately; the new MERN functionality works without the Python AI service. The reference is manual, not a verified AI scan link.
7. Show the server and frontend test output, and describe your actual Code0 development activities.

Suggested short recording: use your screen recorder, keep database credentials or JWTs out of the recording, and demonstrate the workflow above.
