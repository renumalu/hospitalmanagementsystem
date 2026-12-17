import {
  sqliteTable as table,
  text,
  integer,
  uniqueIndex,
  index,
} from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";
const id = () => integer().primaryKey({ autoIncrement: true }),
  str = () => text().notNull(),
  num = () => integer().notNull();
export const doctors = table("doctors", {
  id: id(),
  name: str(),
  department: str(),
  speciality: str(),
  start: str(),
  end: str(),
});
export const users = table("users", {
  id: id(),
  email: str().unique(),
  role: str(),
  hash: str(),
  doctor: integer().references(() => doctors.id),
});
export const sessions = table("sessions", {
  token: text().primaryKey(),
  user: num().references(() => users.id),
  expires: num(),
});
export const attempts = table("attempts", {
  key: text().primaryKey(),
  count: num(),
  until: num(),
});
export const patients = table("patients", {
  id: id(),
  name: str(),
  dob: str(),
  gender: str(),
  phone: str(),
  address: str(),
  emergency: str(),
  created: str(),
});
export const visits = table(
  "visits",
  {
    id: id(),
    patient: num().references(() => patients.id),
    doctor: num().references(() => doctors.id),
    department: str(),
    slot: str(),
    reason: str(),
    status: str(),
    symptoms: text(),
    diagnosis: text(),
    notes: text(),
    advice: text(),
    rx: text(),
  },
  (t) => [
    uniqueIndex("slot")
      .on(t.doctor, t.slot)
      .where(sql`status <> 'Cancelled'`),
    index("history").on(t.patient),
  ],
);
export const beds = table(
  "beds",
  { id: id(), ward: str(), room: str(), number: str(), status: str() },
  (t) => [uniqueIndex("location").on(t.ward, t.room, t.number)],
);
export const stays = table(
  "stays",
  {
    id: id(),
    patient: num().references(() => patients.id),
    doctor: num().references(() => doctors.id),
    department: str(),
    bed: num().references(() => beds.id),
    at: str(),
    reason: str(),
    discharged: text(),
    diagnosis: text(),
    summary: text(),
    advice: text(),
    followup: text(),
  },
  (t) => [
    uniqueIndex("active_bed")
      .on(t.bed)
      .where(sql`discharged IS NULL`),
    uniqueIndex("active_patient")
      .on(t.patient)
      .where(sql`discharged IS NULL`),
  ],
);
export const lines = table(
  "lines",
  {
    id: id(),
    stay: num().references(() => stays.id),
    category: str(),
    description: str(),
    qty: num(),
    rate: num(),
  },
  (t) => [index("items").on(t.stay)],
);
export const payments = table(
  "payments",
  {
    id: id(),
    stay: num().references(() => stays.id),
    amount: num(),
    mode: str(),
    paid: str(),
    reference: str(),
  },
  (t) => [index("receipts").on(t.stay)],
);

// Only accounts created through registration are linked to a patient.
export const portal = table("portal", {
  user: integer()
    .primaryKey()
    .references(() => users.id),
  patient: num()
    .unique()
    .references(() => patients.id),
});
