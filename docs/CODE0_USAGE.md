# Code0 usage — complete before submission

**Status: pending candidate execution.** This document is a template, not evidence of actual Code0 use. Install the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0), open the project folder, and use it for 3–5 substantive development activities. Review each change before accepting it. Make your own commits, run the listed tests, record actual results, and summarize the verified activities in the root README. Do not send secrets, scan samples or customer data to any AI tool.

## Suggested activities (choose at least three and actually implement improvements)

| Activity | Suggested Code0 prompt | How to independently verify |
| --- | --- | --- |
| 1 — Validation | Review server/src/validation.js and add a test for a missing or unexpected input field. Explain why this prevents invalid MongoDB queries. | Run npm test, inspect the test and manually send invalid JSON or an unsupported status. |
| 2 — Authorization | Review server/src/repository.js and server/test/workflows.js; suggest an additional owner-isolation regression test. | Register two test users. Verify cross-user list, read, patch and delete cannot access the other user's case. Run npm run test:db. |
| 3 — Frontend usability | Review frontend/src/components/investigations/InvestigationWorkspace.jsx; implement and test a useful improvement to form focus, keyboard access, messages, or filter reset. | Run npm test; inspect the change and manually test the rebuilt page. |
| 4 — Database behavior | Review search/pagination and suggest a regression test for literal regex characters or page boundaries. | Use a real test MongoDB instance, add synthetic records and run npm run test:db. |
| 5 — Error handling | Review app.js and frontend request handling; add and test a controlled failure case (e.g. 413 request size or API unavailable state). | Reproduce the failure on localhost; confirm meaningful messages and no stack traces/secrets in responses. |

## Actual activity log

Fill in one subsection per activity performed. Remove unperformed entries. Add 3–5 completed summaries to README before submitting.

### Activity 1
- Date / file(s):
- Actual Code0 prompt and output summary:
- Change I made (diff or commit):
- How I independently verified it:
- Actual result / outcome:

### Activity 2
- Date / file(s):
- Actual Code0 prompt and output summary:
- Change I made (diff or commit):
- How I independently verified it:
- Actual result / outcome:

### Activity 3
- Date / file(s):
- Actual Code0 prompt and output summary:
- Change I made (diff or commit):
- How I independently verified it:
- Actual result / outcome:

### Activity 4 (optional)
- Date / file(s):
- Actual Code0 prompt and output summary:
- Change I made (diff or commit):
- How I independently verified it:
- Actual result / outcome:

### Activity 5 (optional)
- Date / file(s):
- Actual Code0 prompt and output summary:
- Change I made (diff or commit):
- How I independently verified it:
- Actual result / outcome:
