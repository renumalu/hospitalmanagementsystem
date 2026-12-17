# Same-origin JSON API
GET /api/desk?health=1 checks database availability. GET /api/desk returns the signed-in role, doctor id and arrays of patients, doctors, visits, beds, stays, lines and payments. Doctor responses exclude finance and ward data. Small demo lists are filtered on the client without pagination. Responses are private and uncached.

POST /api/desk requires application/json and X-Desk: 1. Send action plus the following fields. Success returns ok and where applicable id. Use a cookie jar after login.

| action | fields | permission |
|---|---|---|
|login|email, password|anonymous, throttled|
|logout|none|signed in|
|patient|optional id, name, dob, gender, phone, address, emergency|Admin or Reception|
|doctor|optional id, name, department, speciality, start, end|Admin|
|visit|patient, doctor, slot, reason|Admin or Reception|
|status|id, status|Admin or Reception|
|consult|id, symptoms, diagnosis, notes, advice, rx|Admin or assigned Doctor|
|bed|ward, room, number, status for creation or id, status for update|Admin|
|admit|patient, doctor, bed, at, reason|Admin or Reception|
|line|stay, category, description, qty, rate|Admin|
|pay|stay, amount, mode, reference|Admin|
|discharge|stay, discharged, diagnosis, summary, advice, followup|Admin|

Dates use YYYY-MM-DD, times HH:mm and local timestamps YYYY-MM-DDTHH:mm. Enter rupees with at most two decimals. Responses use paise. Errors return an error string with 400 validation, 401 session, 403 permission, 409 conflict, 429 throttle or 503 storage failure. Refresh before retrying a financial operation. No cross-origin API, third-party credentials or webhooks.

## Patient portal and staff logins

| Request | Input | Result |
| --- | --- | --- |
| POST register | email, password, name, dob, gender, phone, address, emergency | Creates a fresh patient and signed-in Patient account atomically |
| POST staff | email, password, role and doctor ID for Doctor | Admin creates a Doctor or Reception login |
| GET /api/desk?availability=2026-12-18&doctor=1 | Authenticated, date and doctor ID | Taken HH:mm strings and current IST timestamp |
| POST visit as Patient | doctor, slot, reason | Own future booking only |
| POST cancel | id | Patient cancels their own future Booked or Confirmed visit |

All POST requests go to /api/desk and include the action key. The UI supplies actor on signed-in requests to detect an account change in another tab. The server obtains identity from the session. Registration ignores role and patient identifiers. Passwords require 10–150 characters for new accounts. Sign-in and registration share a limit of 30 attempts per source per ten-minute window.

Example booking for a patient with an active session

```json
{"action":"visit","doctor":1,"slot":"2026-12-18T13:30","reason":"Fictional follow-up"}
```

Choose a future time from the available list. A successful write returns an object such as `{"ok":true,"id":17}`. A duplicate slot returns HTTP 409. GET returns a user object, local time and the seven arrays listed above, reduced to authorized records. Patient responses omit internal visit notes. The portal can print discharge text and itemised bills.
