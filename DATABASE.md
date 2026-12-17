# D1 relational model
See drizzle/0000_premium_talisman.sql for the exact typed column dictionary, primary keys and foreign keys. IDs are generated integers except the two text keys for sessions and attempts. Dates are ISO text in IST. Expiry times are Unix milliseconds. Rates and payments are integer paise.
```mermaid
erDiagram
 doctors ||--o{ users : assigned
 users ||--o{ sessions : owns
 doctors ||--o{ visits : sees
 patients ||--o{ visits : books
 patients ||--o{ stays : enters
 doctors ||--o{ stays : attends
 beds ||--o{ stays : houses
 stays ||--o{ lines : charges
 stays ||--o{ payments : receives
```
A visit contains its optional consultation. A stay is also the invoice header and nullable discharge record. UHID is a stable rendering of the patient key. Occupancy and balance are derived. Partial unique indexes protect noncancelled slots, one active admission per patient and one occupant per bed. Location and email are unique. History, item and receipt indexes support lookups. Attempts stores temporary login counters.
D1 has no application row policies. The Worker restricts rows by authenticated role. Never use real data. Apply migrations in order, seed once in a batch. Before changes use a protected export or D1 Time Travel and verify a restored copy against record counts and balances. Invalidate restored sessions.

## Patient access migration

0001_patient_portal.sql adds portal.user (INTEGER primary key referencing users.id) and portal.patient (INTEGER, unique, required, referencing patients.id). The one-to-one link is optional for existing records. No existing UHID is claimed, merged or backfilled. A registration batch inserts the account, the demographics and the ownership link in one transaction. A duplicate email rolls the batch back. The portable adapter tracks applied migrations in SQLite user_version. The local Worker initializer checks for the original and portal tables separately.
