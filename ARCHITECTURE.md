# Harbour architecture

## Why a single application

The assignment needs a reliable hand-off between reception, clinical staff and billing. A single same-origin service and one relational database allow a conditional write to protect each transition. Both deployment targets share business logic.

```mermaid
flowchart TD
  U["Staff or patient"] --> UI["React desk and patient portal"]
  UI -->|Hosted| W["Vinext route on Worker"]
  UI -->|Portable| N["Node HTTP listener"]
  W --> H["Session and action handler"]
  N --> H
  H --> A{"Role and record ownership"}
  A -->|Denied| E["Safe HTTP error"]
  A -->|Allowed| Q["Bound statements and batches"]
  Q --> D["D1 on the host"]
  Q --> S["SQLite on the local computer"]
```

| Area | Key files | Responsibility |
| --- | --- | --- |
| Browser | app/page.tsx, app/Booking.tsx, app/Portal.tsx | Sign-in, staff registers, free slot picker, forms and personal history |
| Presentation | app/Welcome.tsx, app/Campus.tsx, app/welcome.css, app/globals.css, app/Hospital.tsx | Responsive registers, ward map, custom illustration and print styles |
| Client model | app/model.ts | UHID display, local timestamps and invoice projection |
| HTTP | app/api/desk/route.ts, local/start.mjs | One same-origin contract and separate entry points |
| Business rules | db/desk.mjs | Validation, sessions, role checks, state changes, payments and discharge |
| Storage | db/schema.ts, drizzle, local/sqlite.mjs | Schema, indexes, migrations and portable adapter |
| Seed | db/seed.mjs, db/accounts.json | Synthetic fixtures and salted initial password verifiers |
| Quality | tests/workflow.mjs, tests/forms.mjs | Service, bundled Worker and React form regressions |

## Access and data flow

An authenticated read returns one role-filtered snapshot. Doctor queries only include assigned visits and patients. Reception receives operational fields without consultation notes or discharge text. Patients see their own records, with internal clinical notes omitted. The calendar query returns occupied times for a doctor and day without identifying other patients. Mutations recheck identity and state on the server. A successful write triggers a fresh read. Unknown roles fail closed.

A new patient account, new patient row and ownership link are committed in one serial D1 or SQLite batch. The client never chooses the registration link. One staff doctor login is allowed per clinician. Passwords use individually salted PBKDF2-SHA256 verifiers. A random session identifier is held in an HttpOnly SameSite cookie, Secure on HTTPS. Only its digest is stored, with an eight-hour expiry. The service checks JSON, a custom header and browser fetch context. Throttling covers sign-in and registration.

## State and consistency

```mermaid
flowchart TD
  B["Booked"] --> C["Confirmed"]
  B --> I["Checked in"]
  C --> I
  B --> X["Cancelled"]
  C --> X
  I --> X
  I --> V["Completed consultation"]
  V -->|Optional admission| A["Admitted with bed"]
  A --> F["Itemised bill"]
  F --> P{"Nonempty and paid?"}
  P -->|No| R["Record receipt"]
  R --> P
  P -->|Yes| D["Finalise discharge"]
  D --> L["Bed becomes available"]
```

Staff may admit a walk-in directly. Partial unique indexes reserve doctor slots and protect active patient and bed assignments. Bed occupancy is derived from an active stay. Finalisation sets a discharge timestamp only when the invoice has charges and a zero balance. Occupancy disappears in the same change. Charge rates and receipts are integer paise. Conditional inserts prevent overpayment and further changes after discharge.

## Operation and limits

The public health route performs a database read. Monitor non-200 responses and sustained 503s. Avoid logging clinical payloads or credentials. Export D1 or create a recovery point before schema changes. Verify restores separately by comparing counts and balances. For the portable demo, stop the server before backing up the SQLite file. No external alerting is configured. For a larger deployment, replace whole snapshots with indexed pagination and add audit trails, identity verification, a privacy review and tested disaster recovery.

## Reviewer transition
The initial screen in app/Welcome.tsx selects an entry form. Role shortcuts populate email only. Server-side sign-in still verifies the password and loads the stored role. db/reviewer-upgrade.mjs matches the old verifier fingerprint, role and exact built-in demo email before replacing the verifier and expiring previous sessions in one atomic batch. A new installation seeds the updated verifiers directly. The shared password is solely for the evaluation deployment.
