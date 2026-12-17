# Release verification

**Verdict — ready for a fictional assignment demonstration, with the limits below.**

| Check | Result | Evidence |
| --- | --- | --- |
| TypeScript and production Worker build | Passed | npm run check and Vinext build |
| Service on temporary SQLite | Passed | 87 API checks |
| Same suite on built Worker with isolated D1 | Passed | 87 API checks |
| React forms | Passed | Registration, cancellation, staff journey, split payments, bed release and return login in jsdom |
| Local Worker upgrade | Passed | Added portal table to the original local schema and re-ran setup without replaying the migration |
| Layout | Reviewed | Chromium, desktop and 390px frames rendered from synthetic form-test states |

The API suite covers invalid dates and booking hours where applicable, role enforcement, appointment collisions, double completion, duplicate beds, active admissions, discharge with an empty or partially paid bill, excessive receipts, final settlement, bed reuse, locked charges, logout, session expiry and unavailable storage. Additional cases exercise patient signup, duplicate email, account separation, calendar availability, cancellation, history, staff provisioning and role restrictions.

The React test runs the compiled portable client against the actual request handler in memory. It simulates dialog confirmation and checks form validity. The screenshot guide captures the resulting screens using fictional data. Screenshots are layout evidence. The suite has not exercised every live authenticated browser interaction, physical phones, Windows shell integration, load, accessibility assistive devices, production restore or real clinical privacy compliance.

## Manual acceptance

Run the README walkthrough on a clean local copy. In two separate browser profiles, show the same doctor slot, book in one and try the stale selection in the other. Confirm the server rejects the second write. Verify a completed visit is printable from the correct patient account. Refresh each desk after another user acts. Check print preview at A4 size. Retire the public demo after assessment.

The payment form test rejects browser confirmation prompts during receipt entry. It verifies the Harbour heading and amount, tests returning to the populated form and closing without writing, and records partial and final receipts only on explicit confirmation.

The welcome screen, staff role selector and registration page were reviewed in Chromium. The React test checks all three email shortcuts and the new registration text. The three demo logins were checked against both an original seeded SQLite store and an empty store. Shared access is suitable only for evaluation with synthetic data.

## Welcome and role checks

The updated React suite switches the campus to night and back, pauses and resumes animation, and opens and closes each guide before registration. The day and night pages were inspected in Chromium, including a 390px-wide view of the day page. Each seeded staff login returned its expected role against fresh and upgraded SQLite and isolated D1 stores. The screenshots use test fixtures and the local preview. The live database has independent state.
