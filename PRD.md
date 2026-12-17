# Harbour | Product brief
Hospital staff need one record linking the outpatient queue to the ward and cashier. Use synthetic data exclusively. A reviewer acting as administrator must be able to finish the entire journey in one session.

- As Reception, I register or correct demographics, search by UHID, phone or name, schedule a half-hour slot, confirm arrival, cancel and place an inpatient in a free bed. I can see operational histories and balances.
- As Doctor, I see my assigned visits, document symptoms, diagnosis, notes, advice and prescription lines and complete the visit. Only my assigned patient list is visible.
- As Admin, I can also manage clinicians and rooms, complete consultations, enter charges and receipts, review dues and finalise discharge.

## Acceptance
Overview shows counts and today's queue. Patients links to a longitudinal profile. Appointments filters by status and date. Doctors shows hours. Wards shows physical occupancy. Billing lists stays with payment state. A conflicting booking or admission must fail even with two desks open. Partial payment must leave discharge blocked. Settlement and discharge must preserve history and immediately free the bed. Refresh must retain all changes.

Show progress during reads and writes, recovery on failed reads, in-context validation, completion feedback and explicit empty lists. Support phones and keyboards. Keep staff access private behind sign-in.
Assumptions include IST, recurring daily hours, one INR invoice per admission, manually entered rates, no tax or discount, and no override. External integrations, prescribing decisions, live payments and clinical use are excluded. Public access needs owner approval.

## Patient access extension

As a new patient I can register a fictional account, book or cancel future visits and print my own visit summaries, prescriptions, receipts and discharge advice. The account never claims an existing patient. As Admin I can provision reception and doctor logins. The waiting queue isolates checked-in visits. On mobile, each register row carries its own labels. Tests must reject cross-patient access and retain the original staff workflow.
