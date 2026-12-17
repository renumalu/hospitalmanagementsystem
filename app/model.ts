export type Row = {
  login?: string;
  id: number;
  name: string;
  dob: string;
  gender: string;
  phone: string;
  address: string;
  emergency: string;
  department: string;
  speciality: string;
  start: string;
  end: string;
  slot: string;
  reason: string;
  status: string;
  patient: number;
  doctor: number;
  bed: number;
  ward: string;
  room: string;
  number: string;
  at: string;
  discharged: string;
  diagnosis: string;
  summary: string;
  advice: string;
  followup: string;
  rx: string;
  symptoms: string;
  notes: string;
  stay: number;
  category: string;
  description: string;
  rate: number;
  qty: number;
  amount: number;
  paid: string;
  mode: string;
  reference: string;
};
export type Snapshot = {
  user: { role: string; email: string; doctor: number };
  local: string;
  patients: Row[];
  doctors: Row[];
  visits: Row[];
  beds: Row[];
  stays: Row[];
  lines: Row[];
  payments: Row[];
};
export const uhid = (id: number) => "HB-" + String(id).padStart(5, "0");
export const money = (n: number) =>
  (n / 100).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: n % 100 ? 2 : 0,
  });
export const stamp = (s: string) => s.replace("T", " · ");
export const clock = () =>
  new Date(Date.now() + 19800000).toISOString().slice(0, 16);
export const rates = {
  "Room / bed": 1500,
  Consultation: 600,
  Procedure: 2500,
  Lab: 400,
  Pharmacy: 250,
  Other: 100,
};
export function invoice(d: Snapshot, id: number) {
  const lines = d.lines.filter((l) => l.stay === id),
    payments = d.payments.filter((l) => l.stay === id);
  const total = lines.reduce((s, l) => s + l.qty * l.rate, 0),
    paid = payments.reduce((s, l) => s + l.amount, 0);
  return {
    lines,
    payments,
    total,
    paid,
    due: total - paid,
    status: !total
      ? "No charges"
      : paid === total
        ? "Paid"
        : paid
          ? "Partially Paid"
          : "Unpaid",
  };
}
