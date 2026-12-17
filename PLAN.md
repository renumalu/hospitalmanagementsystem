# Delivery plan
1. Define roles and table constraints in db/schema.ts. Generate and replay the migration on empty SQLite. Require duplicate allocation rejection.
2. Implement demo initialization and session handling in app/api and db. Verify expired and incorrect logins before exposing records.
3. Add patient and OPD actions plus profile forms in app. Verify UHID search, collisions, doctor scope and completion.
4. Add bed placement and financial actions using the active admission constraint. Test partial payment, settlement, discharge and reuse.
5. Connect the responsive desk and review empty, failed and completed states. Exercise the built site, document setup and package reviewer evidence.

Start with the filtered unique indexes for active beds and appointments.

## Portal release
6. Add the portal migration, ownership-scoped queries, time availability and admin provisioning. Verify transactional signup and separate patient sessions.
7. Add the patient desk, booking picker and small-screen rows. Exercise forms with an in-memory database.
8. Ship the Node SQLite launcher, rerun the built Worker integration suite and verify an extracted archive.
