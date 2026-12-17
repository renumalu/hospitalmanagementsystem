# Harbour HIMS

**Hospital Information Management System** · C R Renuka · 48-hour full-stack assignment

[Open Harbour](https://harbour-hims-crr26.thrivingpenny32.chatgpt.site/)  ·  [Check the API](https://harbour-hims-crr26.thrivingpenny32.chatgpt.site/api/desk?health=1)  ·  [Screenshot walkthrough](public/Harbour-Walkthrough-v4.pdf)  ·  [API reference](API.md)  ·  [Verification](QA.md)

Harbour follows a patient from an outpatient appointment to the moment their hospital bed becomes available again. Reception, the attending doctor and the administrator work from one patient ID. Patients have their own view of bookings, prescriptions and bills.

**The quickest demonstration** is to start as Admin and follow [one patient through the hospital](#one-patient-through-the-hospital). Record ₹1,000 against a ₹1,900 bill. Try discharge, settle the remaining ₹900 and watch the bed return to Available.

> This is an evaluation environment. Use sample data only. The hosted database is shared across reviewers. No real money moves.

![Harbour’s illustrated welcome page with separate entrances for patients and staff](docs/v4-welcome.jpg)

## Reviewer access

On the welcome screen, choose **Staff sign in** in the top right. Select a role to fill its email and enter the password from **`Harbour-Reviewer-Logins.txt`**. That file sits beside `START-HERE.txt` in the private ZIP, one level above this README. All three preconfigured staff accounts use the same evaluation password. For a Git-only review, use the separate login sheet provided by the candidate.

| Role | Account | Best task to try | Access boundary |
| --- | --- | --- | --- |
| Admin | `admin@harbour.test` | Run the entire demonstration, manage doctors and beds, collect payments | No override for a bill with dues |
| Reception | `reception@harbour.test` | Register, search, edit, schedule, check in and admit | Can check balances. Cannot post payments, read clinical notes or discharge |
| Doctor | `doctor@harbour.test` | Open Dr Meera Nair’s checked-in visits and complete a consultation | Assigned patients and visits only. No ward or finance data |
| Patient | **Register as a patient** | Book or cancel a future visit and print records | Only the patient linked to that account |

For **Patient** access, use a unique test email and create a password of 10–150 characters. The application signs you in immediately. Return through **Patient sign in** with that email. Each registration creates a new UHID, the unique hospital ID. It cannot claim a record that staff created earlier.

Use **Sign out** before switching accounts. For two roles side by side, use different browser profiles. Tabs in the same profile share a session. Use the refresh control after another person changes a record.

## Run the ZIP in Antigravity

1. Install [Node.js 24 LTS](https://nodejs.org/) and reopen Antigravity if you just installed it.
2. Extract the entire ZIP to a writable folder. Choose **File → Open Folder** and select **Harbour**, the folder containing `package.json`, `README.md` and `Start-Windows.cmd`.
3. Choose **Terminal → New Terminal** and run the following commands.

```powershell
node --version
node local/start.mjs
```

4. Keep the terminal open. Visit [http://127.0.0.1:8787](http://127.0.0.1:8787) and choose **Staff sign in → Admin**. Stop with **Ctrl+C**.

Windows users can also double-click `Start-Windows.cmd`. The ZIP contains the compiled client, so this path needs no package installation, database server, cloud account or API key. The server listens on loopback only. The first run creates `local/harbour.sqlite`. Restarting preserves your work on this computer. The hosted demo and portable database are independent.

## One patient through the hospital

This exercise covers the eight required checkpoints. Use Admin throughout or hand the consultation to the assigned Doctor. The examples use a new sample patient named Kiran Roy. Choose any free time and bed if someone has already used the examples.

| Step | What to do | What to verify |
| --- | --- | --- |
| 1 · Register | From **Overview → Register patient**, enter name, birth date, gender, phone, address and emergency contact. Save and copy the HB number. | Search **Patients** by name, phone or UHID. Open **View record → Edit details** and update the address. The ID stays the same. |
| 2 · Book | From the record, choose **Book appointment**. Select Dr Meera Nair, today, a free half-hour and a reason. | Find the booking in **Appointments** using the date and status. The department follows the doctor. That time disappears from the doctor’s available slots. |
| 3 · Consult | Open **View**, optionally **Confirm booking**, then **Check in**. Enter symptoms, diagnosis, notes, advice and optional prescription items. Choose **Complete consultation** and confirm. | The appointment is **Completed**. Reopen it from patient history to verify the saved consultation. |
| 4 · Admit | Choose **Admit patient** from the record. Check the date, time and doctor. Select an available bed and enter a reason. | The admission opens with an invoice. Record the ward, room and bed number. |
| 5 · Check occupancy | Open **Wards**. Find the patient under **Current inpatients** and inspect their position in **Bed register**. | The bed is **Occupied**. Open another admission form and verify that bed is absent from the list, then close the form. |
| 6 · Bill | Choose **Bill → Add charge**. Add quantity 1 of **Room / bed** at ₹1,500 and quantity 1 of **Lab** at ₹400. | Check **Unpaid** and ₹1,900 outstanding. The example below shows how to split the receipts. |
| 7 · Discharge | Record ₹1,000 in cash. Try **Discharge**. Collect the final ₹900 by UPI. Open **Discharge** again, supply date, time, diagnosis, summary, advice and follow-up, then **Finalise discharge**. | Discharge is blocked at ₹900 due and succeeds at ₹0. The bill retains both receipts. |
| 8 · Release | Return to **Wards** and inspect the same bed. Reopen the patient’s record and final invoice. | The bed is **Available**, the patient has left the active list and the admission shows **Discharged**. Use **Print** to save a PDF. |

### What the reviewer should see at checkout

Choose **Record payment → Review payment**. The Harbour dialog shows the amount, mode, optional reference and balance after payment. **Go back** preserves the form. Closing discards the review. Only **Confirm payment** records a receipt. Cash, UPI, Card and Bank transfer are simulated.

| Event | Total | Received | Due | Discharge |
| --- | ---: | ---: | ---: | --- |
| Room and lab charges | ₹1,900 | ₹0 | ₹1,900 | Blocked |
| Cash receipt | ₹1,900 | ₹1,000 | ₹900 | Blocked |
| UPI receipt | ₹1,900 | ₹1,900 | ₹0 | Allowed |

An empty bill also blocks discharge. The server rejects overpayments and further charges or receipts after discharge. Staff can change sample rates before posting. One invoice covers one admission. There are no taxes, discounts or refunds in this version.

## More ways to evaluate Harbour

- **Patient portal** · Register first, book a future slot under **My care** and note the UHID. Find that same UHID as staff, complete the visit, then return as the patient. **Visit notes → View prescription** shows the advice and prescription. **Bills & discharge** lists inpatient records. Choose **Print / Save PDF** to keep a copy. **Cancel** is available for future Booked or Confirmed visits.
- **Staff administration** · As Admin, open **Doctors → Add doctor** to set department, speciality and daily hours. **Edit** changes a profile. Choose **Create login** for a doctor without an account or **Add reception login** for a receptionist. Set an individual email and password. A doctor profile alone does not grant sign-in access.
- **Ward management** · Use **Wards → Add bed** to add a ward, room and bed position. Select a free position to mark it Cleaning or Maintenance, then return it to Available. An occupied position opens its bill.
- **Reports** · **Overview** summarises total patients, today’s visits, occupied and available beds, active admissions and dues. Try **Waiting**, filter appointments by date and status, or filter **Billing** by **Partially Paid**. Search by UHID to follow the same patient across desks.
- **Welcome page** · The moon switches the illustrated campus to night. Pause the animation beside the ambulance. The three guides explain booking, check-in and finding records. The page respects reduced-motion preferences.

![Admin overview showing the day’s queue, dues and bed register in a synthetic test run](docs/v4-overview.jpg)

<details>
<summary>See the illuminated campus in night view</summary>

![Night view of the Harbour campus](docs/v4-evening.jpg)

</details>

## Architecture

The same React screens and request handler run in two environments. The hosted application uses a Cloudflare Worker and D1. The portable application uses Node's HTTP server and built-in SQLite. Each environment has its own database. The browser sends requests to the same origin that serves the page.

```mermaid
flowchart TD
  UI["React and TypeScript · staff desk or patient portal"]
  UI -->|Hosted| W["Vinext route on Cloudflare Workers"]
  UI -->|Portable| N["Node HTTP server"]
  W --> H["Shared handler · db/desk.mjs"]
  N --> H
  H --> G{"Valid request and permission?"}
  G -->|No| E["Safe HTTP error"]
  G -->|Yes| Q["Bound SQL and conditional writes"]
  Q -->|Hosted| D["Cloudflare D1"]
  Q -->|Portable| S["Local SQLite"]
```

On login the server verifies a salted PBKDF2-SHA256 password hash and issues an eight-hour HttpOnly, SameSite cookie with Secure on HTTPS. Only the session token digest is stored. Login and registration are rate-limited. The role selector fills an email. The server looks up the role and checks record ownership for every private request. Public operations include health, login and patient signup.

A successful write triggers a new read of the authorised records. The UI filters this small dataset locally. This keeps navigation simple for the assignment. Larger deployments would need indexed pagination, narrower queries and a deliberate multi-user update strategy.

### Data model and integrity

```mermaid
erDiagram
    USERS ||--o{ SESSIONS : owns
    USERS ||--o| PORTAL : links
    PATIENTS ||--o| PORTAL : identifies
    PATIENTS ||--o{ VISITS : books
    DOCTORS ||--o{ VISITS : sees
    PATIENTS ||--o{ STAYS : enters
    DOCTORS ||--o{ STAYS : attends
    BEDS ||--o{ STAYS : houses
    STAYS ||--o{ LINES : itemises
    STAYS ||--o{ PAYMENTS : receives
```

| Decision | Why it matters | Implementation |
| --- | --- | --- |
| Generate the UHID from the patient key | Edits preserve a stable ID such as `HB-00017` | [Display model](app/model.ts) |
| Create account, patient and ownership link in one batch | A duplicate email cannot leave a partial registration | [Registration handler](db/desk.mjs) |
| Reserve doctor/time pairs for non-cancelled visits | Two users cannot both book the last available slot | [SQL indexes](drizzle/0000_premium_talisman.sql) |
| Store the consultation on the visit | Only the assigned doctor or Admin can complete a checked-in visit once | [Visit transitions](db/desk.mjs) |
| Use one active stay per patient and bed | The database resolves conflicting admissions even if two users saw the same free bed | [Schema](db/schema.ts) |
| Store rates and receipts in integer paise | The balance equals the sum of quantity × rate less all receipts, without fractional currency drift | [Invoice calculation](app/model.ts) |
| Derive occupancy from an open stay | The conditional discharge write checks the balance and ends occupancy together | [Discharge rules](db/desk.mjs) |

See [architecture and state transitions](ARCHITECTURE.md) and [database notes](DATABASE.md) for more detail.

## Folder structure

| Path | Contents |
| --- | --- |
| [app/](app/) | React screens and CSS. `page.tsx` coordinates the staff desk, `Portal.tsx` is the patient view and `Booking.tsx` handles available times. |
| [app/Welcome.tsx](app/Welcome.tsx) · [Campus.tsx](app/Campus.tsx) | Entry points, patient guides and original SVG animation. `welcome.css` handles motion and responsive styles. |
| [app/api/desk/route.ts](app/api/desk/route.ts) | Hosted GET and POST route for the browser. |
| [worker/](worker/) | Worker entry point for the hosted build. |
| [db/](db/) | `desk.mjs` contains the service, `schema.ts` the Drizzle definitions, `seed.mjs` the sample rows and `accounts.json` the salted password verifiers. |
| [drizzle/](drizzle/) | Ordered SQL migrations for the clinical tables, indexes and patient account link, plus schema snapshots. |
| [local/](local/) | Node HTTP launcher, SQLite adapter, HTML and React entry. The ZIP also includes the compiled `client.js`. |
| [scripts/](scripts/) | Build, local Worker setup, packaging and optional account generation. |
| [tests/](tests/) | Database and API scenarios in `workflow.mjs`, React interactions in `forms.mjs`. |
| [public/](public/) · [docs/](docs/) | Favicon, walkthrough PDF and README screenshots. |
| [lib/](lib/) · [vendor/](vendor/) | Framework support files and bundled styling resources from the starter. |
| [package.json](package.json) · [package-lock.json](package-lock.json) | Project tasks and pinned dependency tree. |
| [PRD](PRD.md) · [Design](DESIGN.md) · [Plan](PLAN.md) | Product requirements, interface decisions and implementation plan. |

## API at a glance

The hosted API is [`/api/desk`](https://harbour-hims-crr26.thrivingpenny32.chatgpt.site/api/desk) on the same origin as the website. An anonymous request to the private snapshot should return HTTP 401. The [public health check](https://harbour-hims-crr26.thrivingpenny32.chatgpt.site/api/desk?health=1) reads the database and returns `{"ok":true}` on success.

| Method and path | Purpose |
| --- | --- |
| `GET /api/desk?health=1` | Public database readiness check |
| `GET /api/desk` | Role-filtered snapshot for the current session |
| `GET /api/desk?availability=YYYY-MM-DD&doctor=1` | Reserved times and current IST time for the picker |
| `POST /api/desk` | JSON command with `action` and its fields, using `Content-Type: application/json` and `X-Desk: 1` |

POST actions include `login`, `logout`, `register`, `staff`, `patient`, `doctor`, `visit`, `status`, `cancel`, `consult`, `bed`, `admit`, `line`, `pay` and `discharge`. Consult the [request fields, example body and permission table](API.md). A conflict returns 409. Refresh the record before deciding whether to repeat a payment.

## Build from source

Use Node 24 and npm from the repository root. A clean Git clone omits generated files. For the portable server, run the following once, then rerun `npm run pack:local` after editing React code.

```sh
npm ci
npm run pack:local
node local/start.mjs
```

Stop the portable server first if you want to test the **Worker** locally. After `npm ci`, run the following.

```sh
npm run setup
npm start
```

`npm run setup` builds the Worker and initialises the local D1 tables under `.wrangler/state`. `npm start` runs the built Worker via Wrangler. Follow the terminal URL. For an editing session use `npm run dev` after setup. On Windows PowerShell, use `npm.cmd` in place of `npm` if script execution is restricted.

### Configuration and sample records

| Setting | Where used | Default or action |
| --- | --- | --- |
| `PORT` | Portable HTTP listener | `8787`. In PowerShell, set `$env:PORT = "8790"` before starting to switch ports. |
| `DB` | Worker binding | Bind a D1 database named by your deployment config. This is a binding, not a password. |
| `CLOUDFLARE_ACCOUNT_ID` · `CLOUDFLARE_API_TOKEN` | Optional Cloudflare CLI deployment | Use the deployment environment's secret store or authenticated Wrangler session. |
| `REVIEWER_DEMO_PASSWORD` | Optional offline account generator only | Leave unset to generate independent random passwords for a separate installation. |

[.env.example](.env.example) lists the optional secret names. The portable launcher reads the process environment directly. No secrets or environment file are required for the supplied demo.

The portable launcher applies the SQL files in filename order and tracks the schema version. The first login or registration on an empty installation seeds **16 sample patients, four doctors, ten visits, 18 beds, six admissions and three staff accounts**. Visits are dated on the initialisation day. Reopen that date to find them later. To start a fresh local demonstration, extract a new copy into a separate directory.

For a **new empty deployment only**, `node scripts/accounts.mjs` replaces the seed verifiers and writes a new private login sheet in the parent directory. Preserve your original sheet before using it. This is not a password reset for an existing installation. Retire the shared demo access after evaluation.

### Deployment

The published site serves the UI and API together over HTTPS, with a managed D1 binding. To reproduce the deployment in a separate Cloudflare account, use a fresh database and authenticated Wrangler session.

1. Run `npm ci`, then `npm run build`. Create a database with `npx wrangler d1 create harbour-review`. Save its database ID.
2. Copy `dist/server/wrangler.json` to `dist/server/harbour.json`, preserving relative asset paths. Set a unique Worker name, use the new database name and ID in `d1_databases` and retain binding `DB`. Keep this configuration separate from the source repository. Recreate it after a clean build.
3. Apply the two migrations to the **empty** database in order and deploy.

```sh
npx wrangler d1 execute DB --remote --config dist/server/harbour.json --file drizzle/0000_premium_talisman.sql
npx wrangler d1 execute DB --remote --config dist/server/harbour.json --file drizzle/0001_patient_portal.sql
npx wrangler deploy --config dist/server/harbour.json
```

4. Open the returned URL, check `/api/desk?health=1`, sign in and exercise the eight checkpoints. For later schema changes, back up the database and apply only pending migrations. Generate new migrations with `npm run db:generate` and update `scripts/init-local.mjs` for each new table or migration.

## Tests and troubleshooting

From a prepared checkout, run the following commands. The UI test uses a separate jsdom installation under `tests/`. The Worker test requires a recent `npm run build` or `npm run setup`.

```sh
npm run check
npm test
npm run test:worker
npm run pack:local
npm install --prefix tests
node tests/forms.mjs
```

| Check | Evidence |
| --- | --- |
| TypeScript and Worker build | Compile checks plus a production build |
| API and persistence | 87 checks on temporary SQLite, repeated against the built Worker with isolated D1 |
| React interactions | Theme, pause, guides, signup, cancellation, staff workflow, payment review, two receipts, release and return login |
| Layout | Chromium desktop and 390px views using synthetic records |

See [QA.md](QA.md) for test boundaries and manual acceptance steps. No test needs access to a real hospital database.

| Symptom | Resolution |
| --- | --- |
| `node` is missing or `node:sqlite` cannot load | Install Node 24 LTS and restart the editor. Confirm `node --version`. |
| Missing `local/start.mjs` | Open the extracted **Harbour** folder, then create a new terminal there. |
| Missing `local/client.js` | Re-extract the complete handoff ZIP or use the source build commands. |
| Port already in use | Stop the earlier instance or set `PORT` and follow the new URL. |
| Doctor sees no appointment | Verify the assigned clinician and date. Reception must check in the patient before consultation. |
| Discharge is blocked | Check for a nonempty bill, a zero balance and a discharge time on or after admission. |
| Session changed or records look stale | Refresh, then sign in again if needed. Use separate profiles for concurrent roles. |

## Scope, assumptions and acknowledgements

- **Clinical scope** · One facility, IST, daily repeating clinic hours and half-hour slots. Patient bookings must be in the future. Staff may enter a same-day walk-in retrospectively. Direct admission is supported. The optional Nurse, Lab and Billing roles are outside this build. Admin performs billing.
- **Operations** · Rates are editable per line. Room charges are manual. There is no payment gateway, identity verification, password recovery, record merging, automated messaging or clinical decision support.
- **Before real use** · Require individual accounts, a privacy and security review, audit logs, verified identity, backup and restore exercises, and operational monitoring. This demonstration is unsuitable for real patient records or clinical decisions.
- **Tools and contributions** · React, TypeScript, Vinext, Vite, Cloudflare Workers and D1, Drizzle, SQLite, Lucide icons, esbuild and jsdom support this implementation. The supplied Vinext starter provides routing and build infrastructure. Harbour uses project-specific CSS and a custom SVG campus. OpenAI coding assistance materially contributed to the interface, implementation, tests and documentation. The running application makes no AI model calls.
