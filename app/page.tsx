"use client";
import { useState, useEffect, useRef, ReactNode, FormEvent } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Stethoscope,
  BedDouble,
  ReceiptText,
  LogOut,
  ArrowRight,
  Plus,
  Search,
  RefreshCw,
  X,
  ArrowLeft,
  Printer,
  ChevronRight,
  LockKeyhole,
} from "lucide-react";
import { Portal } from "./Portal";
import { Booking } from "./Booking";
import Hospital from "./Hospital";
import { Welcome, type Entrance } from "./Welcome";
import {
  Row,
  Snapshot,
  uhid,
  money,
  clock,
  invoice,
  stamp,
  rates,
} from "./model";
const routes = {
  Overview: LayoutDashboard,
  Patients: Users,
  Appointments: CalendarDays,
  Doctors: Stethoscope,
  Wards: BedDouble,
  Billing: ReceiptText,
};
const statuses = [
  "Booked",
  "Confirmed",
  "Checked-in",
  "Completed",
  "Cancelled",
];
const conditions = ["Available", "Cleaning", "Maintenance"];
function Brand() {
  return (
    <div className="brand">
      <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
        <path d="M13 2h10v11h11v10H23v11H13V23H2V13h11z" fill="currentColor" />
        <path
          d="M2 19h10l3-5 5 9 3-5h11"
          stroke="var(--cut)"
          fill="none"
          strokeWidth="2"
        />
      </svg>
      Harbour
    </div>
  );
}
function Badge({ s }: { s: string }) {
  return (
    <span className="badge" data-status={s}>
      {s}
    </span>
  );
}
function Table({
  heads,
  rows,
  empty = "No records to show.",
}: {
  heads: string[];
  rows: ReactNode[][];
  empty?: string;
}) {
  return (
    <div className="scroll">
      {rows.length ? (
        <table className="register-table">
          <thead>
            <tr>
              {heads.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((cells, i) => (
              <tr key={i}>
                {cells.map((c, j) => (
                  <td key={j} data-label={heads[j]}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="empty">{empty}</p>
      )}
    </div>
  );
}
function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="bar">
        {title === "Harbour" ? <Brand /> : <h2>{title}</h2>}
        <button aria-label="Close" className="plain" onClick={close}>
          <X size={19} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function Field({
  label,
  name,
  type = "text",
  value = "",
  wide = false,
  options,
  ...props
}: {
  label: string;
  name: string;
  type?: string;
  value?: string | number;
  wide?: boolean;
  options?: (string | [number | string, string])[];
  maxLength?: number;
  placeholder?: string;
  min?: string | number;
  max?: string | number;
  step?: number;
  pattern?: string;
  required?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}) {
  const { onChange, ...rest } = props;
  return (
    <label className={wide ? "wide" : ""}>
      {label}
      {options ? (
        <select name={name} required defaultValue={value} onChange={onChange}>
          <option value="" disabled>
            Select…
          </option>
          {options.map((o) =>
            Array.isArray(o) ? (
              <option key={o[0]} value={o[0]}>
                {o[1]}
              </option>
            ) : (
              <option key={o}>{o}</option>
            ),
          )}
        </select>
      ) : type === "area" ? (
        <textarea
          name={name}
          required
          defaultValue={value}
          maxLength={2000}
          {...rest}
        />
      ) : (
        <input
          name={name}
          type={type}
          required
          defaultValue={value}
          maxLength={120}
          {...rest}
        />
      )}
    </label>
  );
}
type Modal = {
  payment?: { amount: string; mode: string; reference: string };
  kind: string;
  row?: Row;
  patient?: number;
  doctor?: number;
  stay?: number;
};
export default function Page() {
  const [entry, setEntry] = useState<Entrance>("home");
  const register = entry === "register",
    staff = entry === "staff";
  const [staffEmail, setStaffEmail] = useState("admin@harbour.test");
  function enter(view: Entrance) {
    setEntry(view);
    setStaffEmail("admin@harbour.test");
    fail("");
    window.scrollTo(0, 0);
  }
  const [queue, queueOnly] = useState(false);
  const [data, setData] = useState<Snapshot | null>(),
    [page, setPage] = useState("Overview"),
    [focus, setFocus] = useState(0),
    [modal, setModal] = useState<Modal>(),
    [q, query] = useState(""),
    [status, filter] = useState(""),
    [day, date] = useState(""),
    [busy, setBusy] = useState(false),
    [error, fail] = useState(""),
    [notice, tell] = useState(""),
    [category, rate] = useState<keyof typeof rates>("Room / bed"),
    [clinician, choose] = useState(0);
  function go(name: string, id = 0) {
    setPage(name);
    setFocus(id);
    queueOnly(false);
    query("");
    filter("");
    date("");
    fail("");
    tell("");
    window.scrollTo(0, 0);
  }
  function open(
    kind: string,
    row?: Row,
    patient?: number,
    doctor?: number,
    stay?: number,
  ) {
    fail("");
    tell("");
    rate("Room / bed");
    choose(doctor || data?.doctors[0]?.id || 0);
    setModal({ kind, row, patient, doctor, stay });
  }
  function request(): Promise<Snapshot | null>;
  function request(
    payload: Record<string, unknown>,
  ): Promise<{ ok: boolean; id: number }>;
  async function request(payload?: Record<string, unknown>) {
    const r = await fetch(
      "/api/desk",
      payload
        ? {
            method: "POST",
            headers: { "Content-Type": "application/json", "X-Desk": "1" },
            body: JSON.stringify({ ...payload, actor: data?.user.email }),
          }
        : { cache: "no-store" },
    );
    if (r.status === 401 && payload?.action !== "login") {
      setData(null);
      setModal(undefined);
      if (!payload) return null;
    }
    const result = (await r.json()) as
      Snapshot | { ok: boolean; id: number } | { error: string };
    if ("error" in result) throw Error(result.error);
    if (!r.ok) throw Error("Request failed.");
    return result;
  }
  async function load() {
    setBusy(true);
    fail("");
    tell("");
    try {
      const result = await request();
      if (data && result && data.user.email !== result.user.email)
        go(result.user.role === "Doctor" ? "Appointments" : "Overview");
      setData(result);
    } catch {
      fail("Unable to load records. Check your connection and retry.");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  async function save(action: string, values: Record<string, unknown> = {}) {
    if (busy) return;
    setBusy(true);
    fail("");
    tell("");
    try {
      if (action === "visit" && !values.time)
        throw Error("Select an available time or try a different date.");
      if (action === "visit")
        values.slot = String(values.date) + "T" + values.time;
      const result = await request({ ...values, action });
      setModal(undefined);

      if (action === "logout") {
        setData(null);
        setEntry("home");
        go("Overview");
        return;
      }
      const fresh = await request().catch(() => {
        throw Error(
          "Saved, but the page could not refresh. Reload before trying again.",
        );
      });
      setData(fresh);
      if (!fresh) return;
      if (data && data.user.email !== fresh.user.email) {
        go(fresh.user.role === "Doctor" ? "Appointments" : "Overview");
        return;
      }
      if (
        action === "status" &&
        values.status === "Checked-in" &&
        fresh.user.role === "Admin"
      )
        open(
          "Visit",
          fresh.visits.find((v) => v.id === values.id),
        );
      if (action === "register") {
        setEntry("home");
        go("Overview");
      }
      if (action === "login")
        go(fresh.user.role === "Doctor" ? "Appointments" : "Overview");
      if (action === "patient") go("Patient", result.id);
      if (
        (action === "visit" || action === "consult") &&
        fresh.user.role !== "Patient"
      )
        go("Patient", Number(values.patient));
      if (action === "admit" || action === "discharge")
        go("Invoice", result.id);
      if (action !== "login")
        tell(
          (
            {
              register: "Your patient account is ready.",
              staff: "Staff account created.",
              cancel: "Appointment cancelled.",
              admit: "Admission recorded. Bed occupied.",
              visit: "Appointment booked.",
              consult: "Consultation completed.",
              discharge: "Patient discharged. Bed released.",
              pay: "Payment recorded.",
              patient: "Patient record saved.",
              line: "Charge added.",
            } as Record<string, string>
          )[action] || "Changes saved.",
        );
    } catch (e) {
      fail(
        e instanceof Error && !(e instanceof SyntaxError)
          ? e.message
          : "Connection interrupted. Refresh before retrying.",
      );
    } finally {
      setBusy(false);
    }
  }
  const submit =
    (action: string, extra: Record<string, unknown> = {}) =>
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      void save(action, {
        ...Object.fromEntries(new FormData(event.currentTarget)),
        ...extra,
      });
    };
  const warning = error && (
    <p className="error" role="alert">
      {error}
    </p>
  );
  if (data === undefined)
    return (
      <main className="loading">
        {warning || "Opening Harbour…"}
        {error && <button onClick={load}>Retry</button>}
      </main>
    );
  if (!data && entry === "home")
    return <Welcome logo={<Brand />} enter={enter} warning={warning} />;
  if (!data)
    return (
      <main className={register ? "login signup" : "login"}>
        <section>
          <Brand />
          <div className="building">
            <small>HARBOUR MEDICAL CENTRE</small>
            <h1>{staff ? "Hospital desk" : "Patient portal"}</h1>
          </div>
          <Hospital />
        </section>
        <article>
          <form key={entry} onSubmit={submit(register ? "register" : "login")}>
            <button
              type="button"
              className="return-home"
              disabled={busy}
              onClick={() => enter("home")}
            >
              <ArrowLeft size={16} />
              Back to Harbour
            </button>
            <h1>
              {register
                ? "Create patient account"
                : staff
                  ? "Staff sign in"
                  : "Patient sign in"}
            </h1>
            <p>
              {register
                ? "Set up your account to book appointments and view your visit history."
                : staff
                  ? "Choose a demo role or enter your staff email."
                  : "Sign in to manage your visits and records."}
            </p>
            {staff && (
              <div className="role-picker" role="group" aria-label="Demo role">
                {["Admin", "Reception", "Doctor"].map((role) => {
                  const email = role.toLowerCase() + "@harbour.test";
                  return (
                    <button
                      key={role}
                      type="button"
                      disabled={busy}
                      aria-pressed={staffEmail === email}
                      onClick={() => setStaffEmail(email)}
                    >
                      {role}
                    </button>
                  );
                })}
              </div>
            )}
            {register && (
              <div className="signup-fields">
                <Field name="name" label="Full name" wide />
                <Field
                  name="dob"
                  label="Date of birth"
                  type="date"
                  min="1900-01-01"
                  max={clock().slice(0, 10)}
                />
                <Field
                  name="gender"
                  label="Gender"
                  options={["Female", "Male", "Other", "Undisclosed"]}
                />
                <Field
                  name="phone"
                  label="Phone"
                  type="tel"
                  pattern="[+]?[0-9]{7,15}"
                  placeholder="7–15 digits"
                />
                <Field name="emergency" label="Emergency contact" />
                <Field wide name="address" label="Address" maxLength={400} />
              </div>
            )}
            {staff ? (
              <label>
                Staff email
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="username"
                  maxLength={120}
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                />
              </label>
            ) : (
              <Field
                label="Email address"
                name="email"
                type="email"
                placeholder="name@example.test"
              />
            )}
            <label>
              Password
              <input
                required
                name="password"
                type="password"
                minLength={register ? 10 : 1}
                placeholder={register ? "At least 10 characters" : ""}
                autoComplete={register ? "new-password" : "current-password"}
                maxLength={150}
              />
            </label>
            {warning}
            <button className="primary" disabled={busy}>
              {busy ? "Please wait…" : register ? "Create account" : "Sign in"}
              <ArrowRight size={18} />
            </button>
            {!staff && (
              <button
                className="switch"
                type="button"
                disabled={busy}
                onClick={() => enter(register ? "patient" : "register")}
              >
                {register ? "Back to sign in" : "Register as a patient"}
                <ArrowRight size={17} />
              </button>
            )}
            <aside>
              <LockKeyhole size={15} />
              Demo environment · Keep personal data private
            </aside>
          </form>
        </article>
      </main>
    );
  const d = data,
    { patients, visits, doctors, beds, stays, user } = d;
  const self = user.role === "Patient",
    admin = user.role === "Admin",
    doc = user.role === "Doctor",
    today = clock().slice(0, 10);
  const patient = (id: number) => patients.find((p) => p.id === id)!,
    doctor = (id: number) => doctors.find((p) => p.id === id)!,
    bed = (id: number) => beds.find((p) => p.id === id)!;
  const active = stays.filter((s) => !s.discharged),
    occupant = (b: Row) => active.find((s) => s.bed === b.id),
    available = beds.filter((b) => !occupant(b) && b.status === "Available");
  const location = (b: Row) => b.ward + " · " + b.room + " / " + b.number;
  const match = (s: string) => s.toLowerCase().includes(q.trim().toLowerCase());
  const found = (p: Row) => match([p.name, p.phone, uhid(p.id)].join(" "));
  const link = (id: number) => (
    <button className="link" onClick={() => go("Patient", id)}>
      {patient(id).name}
      <small>{uhid(id)}</small>
    </button>
  );
  const add = (text: string, fn: () => void) => (
    <button className="primary" onClick={fn}>
      <Plus size={17} />
      {text}
    </button>
  );
  const filters = (options?: string[], calendar = false) => (
    <div className="filters">
      <label className="search">
        <Search size={17} />
        <input
          type="search"
          aria-label="Search patients"
          placeholder="Name, UHID or phone"
          value={q}
          onChange={(e) => query(e.target.value)}
        />
      </label>
      {calendar && (
        <input
          type="date"
          aria-label="Appointment date"
          value={day}
          onChange={(e) => date(e.target.value)}
        />
      )}
      {options && (
        <select
          aria-label="Filter status"
          value={status}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">All statuses</option>
          {options.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      )}
      {(q || day || status) && (
        <button
          onClick={() => {
            query("");
            date("");
            filter("");
          }}
        >
          Clear
        </button>
      )}
    </div>
  );
  const heading = (title: string, buttons?: ReactNode) => (
    <div className="heading">
      <h1>{title}</h1>
      <div className="actions">{buttons}</div>
    </div>
  );
  function schedule(rows: Row[], compact = false) {
    return (
      <Table
        heads={[
          compact ? "Time" : "Date & time",
          "Patient",
          "Clinician",
          "Status",
          "Action",
        ]}
        empty="No appointments for this selection."
        rows={rows.map((v) => [
          compact ? v.slot.slice(11) : stamp(v.slot),
          link(v.patient),
          <>
            Dr {doctor(v.doctor).name}
            <small>{v.department}</small>
          </>,
          <Badge s={v.status} />,
          <button onClick={() => open("Visit", v)}>
            {v.status === "Checked-in" && (admin || doc) ? "Consult" : "View"}
            <ChevronRight size={14} />
          </button>,
        ])}
      />
    );
  }
  function map() {
    return (
      <>
        <div className="legend">
          {["Available", "Occupied", "Cleaning", "Maintenance"].map((s) => (
            <span key={s} data-status={s}>
              {s}
            </span>
          ))}
        </div>
        {Array.from(new Set(beds.map((b) => b.ward))).map((w) => (
          <div key={w} className="ward">
            <div className="ward-label">
              <strong>{w} ward</strong>
              <small>
                {available.filter((b) => b.ward === w).length} of{" "}
                {beds.filter((b) => b.ward === w).length} free
              </small>
            </div>
            <div className="beds">
              {beds
                .filter((b) => b.ward === w)
                .map((b) => {
                  const s = occupant(b),
                    state = s ? "Occupied" : b.status;
                  return (
                    <button
                      key={b.id}
                      data-status={state}
                      title={location(b) + " · " + state}
                      aria-label={location(b) + " · " + state}
                      onClick={() => (s ? go("Invoice", s.id) : open("Bed", b))}
                    >
                      <BedDouble size={19} />
                      {b.number}
                      <span className="room">Rm {b.room}</span>
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </>
    );
  }
  function overview() {
    const list = visits.filter((v) => v.slot.startsWith(today));
    const waiting = list.filter((v) => v.status === "Checked-in");
    const metrics = [
      ["Patients", patients.length, "Patients"],
      ["Appointments today", list.length, "Appointments"],
      ["Beds occupied", active.length, "Wards"],
      ["Beds available", available.length, "Wards"],
      ["Active admissions", active.length, "Wards"],
      [
        "Outstanding",
        money(active.reduce((sum, s) => sum + invoice(d, s.id).due, 0)),
        "Billing",
      ],
    ] as const;
    return (
      <>
        {heading(
          "Hospital overview",
          <>
            <button onClick={() => open("Book appointment")}>
              <CalendarDays size={16} />
              Book appointment
            </button>
            {add("Register patient", () => open("Register patient"))}
          </>,
        )}
        <div className="metrics">
          {metrics.map(([label, n, target]) => (
            <button
              key={label}
              onClick={() => {
                go(target);
                if (target === "Appointments") date(today);
              }}
            >
              {label}
              <b>{n}</b>
            </button>
          ))}
        </div>
        <div className="columns">
          <section>
            <div className="bar">
              <h2>Today’s appointments</h2>
              <button className="plain" onClick={() => go("Appointments")}>
                All appointments <ArrowRight size={15} />
              </button>
            </div>
            <div className="queue">
              <button aria-pressed={!queue} onClick={() => queueOnly(false)}>
                All visits · {list.length}
              </button>
              <button aria-pressed={queue} onClick={() => queueOnly(true)}>
                Waiting · {waiting.length}
              </button>
            </div>
            {schedule(queue ? waiting : list, true)}
          </section>
          <section>
            <div className="bar">
              <h2>Bed availability</h2>
              <button className="plain" onClick={() => go("Wards")}>
                Wards <ArrowRight size={15} />
              </button>
            </div>
            {map()}
          </section>
        </div>
      </>
    );
  }
  function ledger(list: Row[]) {
    return (
      <Table
        heads={[
          "Invoice",
          "Patient",
          "Bed",
          "Admission",
          "Total",
          "Balance",
          "Payment",
          "",
        ]}
        rows={list.map((s) => {
          const b = invoice(d, s.id);
          return [
            "IN-" + s.id,
            link(s.patient),
            location(bed(s.bed)),
            <Badge s={s.discharged ? "Discharged" : "Admitted"} />,
            money(b.total),
            money(b.due),
            <Badge s={b.status} />,
            <button onClick={() => go("Invoice", s.id)}>Open</button>,
          ];
        })}
      />
    );
  }
  function profile(p: Row) {
    const current = active.find((s) => s.patient === p.id),
      history = visits.filter((v) => v.patient === p.id).reverse();
    return (
      <>
        <button className="back" onClick={() => go("Patients")}>
          <ArrowLeft size={15} /> Patients
        </button>
        {heading(
          p.name,
          !doc && (
            <>
              <button onClick={() => open("Edit patient", p)}>
                Edit details
              </button>
              <button onClick={() => open("Book appointment", undefined, p.id)}>
                Book appointment
              </button>
              {current ? (
                <button
                  className="primary"
                  onClick={() => go("Invoice", current.id)}
                >
                  Current admission
                </button>
              ) : (
                add("Admit patient", () =>
                  open("Admit patient", undefined, p.id, history[0]?.doctor),
                )
              )}
            </>
          ),
        )}
        <section className="details">
          {Object.entries({
            UHID: uhid(p.id),
            "Birth date": p.dob,
            Gender: p.gender,
            Phone: p.phone,
            Address: p.address,
            Emergency: p.emergency,
          }).map(([k, v]) => (
            <div key={k}>
              <small>{k}</small>
              {v}
            </div>
          ))}
        </section>
        <section>
          <div className="bar">
            <h2>Appointments & consultations</h2>
          </div>
          {schedule(history)}
        </section>
        {!doc && (
          <section>
            <div className="bar">
              <h2>Admissions, bills & discharge summaries</h2>
            </div>
            {ledger(stays.filter((s) => s.patient === p.id).reverse())}
          </section>
        )}
      </>
    );
  }
  function bill(s: Row) {
    const b = invoice(d, s.id),
      editable = admin && !s.discharged;
    return (
      <>
        <button className="back" onClick={() => go("Patient", s.patient)}>
          <ArrowLeft size={15} />
          {patient(s.patient).name} · {uhid(s.patient)}
        </button>
        {heading(
          "Inpatient bill · IN-" + s.id,
          <>
            <button onClick={() => window.print()}>
              <Printer size={16} />
              Print
            </button>
            {editable && (
              <button className="primary" onClick={() => open("Discharge", s)}>
                Discharge
              </button>
            )}
          </>,
        )}
        <section className="details">
          <div>
            <small>Patient</small>
            {patient(s.patient).name} · {uhid(s.patient)}
          </div>
          <div>
            <small>Admission</small>
            {stamp(s.at)}
          </div>
          <div>
            <small>Attending doctor</small>Dr {doctor(s.doctor).name} ·{" "}
            {s.department}
          </div>
          <div>
            <small>Ward · Room / Bed</small>
            {location(bed(s.bed))}
          </div>
          <div>
            <small>Reason</small>
            {s.reason}
          </div>
          <Badge s={s.discharged ? "Discharged" : "Admitted"} />
        </section>
        <div className="columns">
          <div>
            <section>
              <div className="bar">
                <h2>Itemised charges</h2>
                {editable &&
                  add("Add charge", () =>
                    open("Add charge", undefined, undefined, undefined, s.id),
                  )}
              </div>
              <Table
                heads={["Service", "Description", "Qty", "Rate", "Amount"]}
                rows={b.lines.map((l) => [
                  l.category,
                  l.description,
                  l.qty,
                  money(l.rate),
                  money(l.rate * l.qty),
                ])}
                empty="Add a room charge to start the bill."
              />
            </section>
            <section>
              <div className="bar">
                <h2>Payment history</h2>
              </div>
              <Table
                heads={["Received", "Mode", "Reference", "Amount"]}
                rows={b.payments.map((l) => [
                  stamp(l.paid),
                  l.mode,
                  l.reference || "—",
                  money(l.amount),
                ])}
                empty="No receipts yet."
              />
            </section>
          </div>
          <section>
            <div className="bar">
              <h2>Bill summary</h2>
              <Badge s={b.status} />
            </div>
            <div className="summary">
              {Object.entries({
                Subtotal: b.total,
                "Tax / discount": 0,
                "Grand total": b.total,
                Paid: b.paid,
                Outstanding: b.due,
              }).map(([k, v]) => (
                <div key={k}>
                  {k}
                  <strong>{money(v)}</strong>
                </div>
              ))}
              {editable && b.due > 0 && (
                <button
                  className="primary"
                  onClick={() => open("Record payment", s)}
                >
                  Record payment
                </button>
              )}
            </div>
          </section>
        </div>
        {s.discharged && (
          <section>
            <div className="bar">
              <h2>Discharged · {stamp(s.discharged)}</h2>
            </div>
            {admin &&
              details({
                Diagnosis: s.diagnosis,
                Summary: s.summary,
                Advice: s.advice,
                "Follow-up": s.followup,
              })}
          </section>
        )}
      </>
    );
  }
  function details(values: Record<string, string>) {
    return (
      <div className="details">
        {Object.entries(values).map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            {v || "—"}
          </div>
        ))}
      </div>
    );
  }
  function content() {
    switch (page) {
      case "Overview":
        return overview();
      case "Patient":
        return profile(patient(focus));
      case "Invoice":
        return bill(stays.find((s) => s.id === focus)!);
      case "Patients":
        return (
          <>
            {heading(
              "Patients",
              !doc && add("Register patient", () => open("Register patient")),
            )}
            <section>
              {filters()}
              <Table
                heads={[
                  "Patient",
                  "Date of birth",
                  "Gender",
                  "Phone",
                  "Address",
                  "",
                ]}
                rows={patients
                  .filter(found)
                  .reverse()
                  .map((p) => [
                    link(p.id),
                    p.dob,
                    p.gender,
                    p.phone,
                    p.address,
                    <button onClick={() => go("Patient", p.id)}>
                      View record
                    </button>,
                  ])}
              />
            </section>
          </>
        );
      case "Appointments":
        return (
          <>
            {heading(
              doc ? "My appointments" : page,
              !doc && add("Book appointment", () => open("Book appointment")),
            )}
            <section>
              {filters(statuses, true)}
              {schedule(
                visits.filter(
                  (v) =>
                    found(patient(v.patient)) &&
                    (!status || status === v.status) &&
                    v.slot.startsWith(day),
                ),
              )}
            </section>
          </>
        );
      case "Doctors":
        return (
          <>
            {heading(
              "Doctors",
              admin && (
                <>
                  <button onClick={() => open("Staff account")}>
                    Add reception login
                  </button>
                  {add("Add doctor", () => open("Add doctor"))}
                </>
              ),
            )}
            <section>
              <Table
                heads={[
                  "Doctor",
                  "Department",
                  "Speciality",
                  "Daily hours · IST",
                  "Actions",
                ]}
                rows={doctors.map((p) => [
                  <>
                    Dr {p.name}
                    <small>{p.login}</small>
                  </>,
                  p.department,
                  p.speciality,
                  p.start + " – " + p.end,
                  <div className="actions">
                    {admin && !p.login && (
                      <button onClick={() => open("Staff account", p)}>
                        Create login
                      </button>
                    )}
                    {admin && (
                      <button onClick={() => open("Edit doctor", p)}>
                        Edit
                      </button>
                    )}
                    <button
                      onClick={() =>
                        open("Book appointment", undefined, undefined, p.id)
                      }
                    >
                      Book appointment
                    </button>
                  </div>,
                ])}
              />
            </section>
          </>
        );
      case "Wards":
        return (
          <>
            {heading(
              "Wards & beds",
              <>
                {admin && (
                  <button onClick={() => open("Add bed")}>Add bed</button>
                )}
                {add("Admit patient", () => open("Admit patient"))}
              </>,
            )}
            <div className="columns">
              <section>
                <div className="bar">
                  <h2>Current inpatients</h2>
                </div>
                {filters()}
                <Table
                  heads={["Patient", "Location", "Admitted", "Doctor", ""]}
                  rows={active
                    .filter((s) => found(patient(s.patient)))
                    .reverse()
                    .map((s) => [
                      link(s.patient),
                      location(bed(s.bed)),
                      stamp(s.at),
                      "Dr " + doctor(s.doctor).name,
                      <button onClick={() => go("Invoice", s.id)}>Bill</button>,
                    ])}
                />
              </section>
              <section>
                <div className="bar">
                  <h2>Bed register</h2>
                </div>
                {map()}
              </section>
            </div>
          </>
        );
      case "Billing":
        return (
          <>
            {heading("Billing & discharge")}
            <section>
              {filters(["No charges", "Unpaid", "Partially Paid", "Paid"])}
              {ledger(
                stays
                  .filter(
                    (s) =>
                      found(patient(s.patient)) &&
                      (!status || invoice(d, s.id).status === status),
                  )
                  .reverse(),
              )}
            </section>
          </>
        );
    }
  }
  function form(m: Modal) {
    const r = m.row!,
      kind = m.kind;
    function wrap(
      action: string,
      fields: ReactNode,
      label: string,
      extra: Record<string, unknown> = {},
      confirmText = "",
    ) {
      return (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!confirmText || window.confirm(confirmText))
              submit(action, extra)(e);
          }}
        >
          <div className="grid">{fields}</div>
          <footer>
            <button
              type="button"
              disabled={busy}
              onClick={() => setModal(undefined)}
            >
              Close
            </button>
            <button className="primary" disabled={busy}>
              {busy ? "Saving…" : label}
            </button>
          </footer>
        </form>
      );
    }
    const area = (label: string, name: string, optional = false) => (
      <Field name={name} label={label} type="area" wide required={!optional} />
    );
    switch (kind) {
      case "Staff account":
        return wrap(
          "staff",
          <>
            <div className="wide">
              {r ? "Doctor · Dr " + r.name : "Reception"}
              <small>
                Use demo details and a unique password. Share it privately with
                the staff member.
              </small>
            </div>
            <Field wide name="email" type="email" label="Staff email" />
            <label className="wide">
              Password
              <input
                required
                minLength={10}
                maxLength={150}
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 10 characters"
              />
            </label>
          </>,
          "Create staff account",
          { role: r ? "Doctor" : "Reception", doctor: r?.id },
          "Create this staff login?",
        );
      case "Register patient":
      case "Edit patient":
        return wrap(
          "patient",
          <>
            <Field wide name="name" label="Full name" value={r?.name} />
            <Field
              name="dob"
              label="Date of birth"
              type="date"
              min="1900-01-01"
              max={today}
              value={r?.dob}
            />
            <Field
              name="gender"
              label="Gender"
              value={r?.gender}
              options={["Female", "Male", "Other", "Undisclosed"]}
            />
            <Field
              name="phone"
              label="Phone"
              type="tel"
              pattern="[+]?[0-9]{7,15}"
              placeholder="7–15 digits"
              value={r?.phone}
            />
            <Field
              name="emergency"
              label="Emergency contact"
              value={r?.emergency}
            />
            <Field
              wide
              name="address"
              type="area"
              label="Address"
              maxLength={400}
              value={r?.address}
            />
          </>,
          r ? "Update record" : "Register patient",
          { id: r?.id },
        );
      case "Add doctor":
      case "Edit doctor":
        return wrap(
          "doctor",
          <>
            <Field
              wide
              name="name"
              label="Name without title"
              value={r?.name}
            />
            <Field name="department" label="Department" value={r?.department} />
            <Field name="speciality" label="Speciality" value={r?.speciality} />
            <Field
              type="time"
              name="start"
              label="Daily start · IST"
              step={1800}
              value={r?.start || "08:00"}
            />
            <Field
              type="time"
              name="end"
              label="Daily end · IST"
              step={1800}
              value={r?.end || "18:00"}
            />
          </>,
          "Save doctor",
          { id: r?.id },
        );
      case "Book appointment":
        return wrap(
          "visit",
          <>
            {!self && (
              <Field
                wide
                name="patient"
                label="Patient"
                value={m.patient}
                options={patients
                  .slice()
                  .reverse()
                  .map((p) => [p.id, p.name + " · " + uhid(p.id)])}
              />
            )}
            <Booking doctors={doctors} initial={clinician} patient={self} />
          </>,
          "Book appointment",
        );
      case "Admit patient": {
        if (!available.length)
          return (
            <p className="empty">No beds available. Check the ward register.</p>
          );
        return wrap(
          "admit",
          <>
            <Field
              wide
              name="patient"
              label="Patient"
              value={m.patient}
              options={patients
                .filter((p) => !active.some((s) => s.patient === p.id))
                .reverse()
                .map((p) => [p.id, p.name + " · " + uhid(p.id)])}
            />
            <Field
              wide
              name="doctor"
              label="Doctor & department"
              value={clinician}
              options={doctors.map((p) => [
                p.id,
                "Dr " + p.name + " · " + p.department,
              ])}
            />
            <Field
              type="datetime-local"
              name="at"
              label="Admission time · IST"
              max={clock()}
              value={clock()}
            />
            <Field
              name="bed"
              label="Available bed"
              value={r?.id}
              options={available.map((b) => [b.id, location(b)])}
            />
            <Field
              type="area"
              wide
              name="reason"
              label="Reason for admission"
              maxLength={500}
            />
          </>,
          "Admit patient",
        );
      }
      case "Visit":
        return (
          <>
            {details({
              Patient: patient(r.patient).name,
              Appointment: stamp(r.slot),
              Clinician: "Dr " + doctor(r.doctor).name,
              Reason: r.reason,
              Status: r.status,
            })}
            {r.status === "Completed" &&
              r.diagnosis &&
              details({
                Symptoms: r.symptoms,
                Diagnosis: r.diagnosis,
                Notes: r.notes,
                Advice: r.advice,
                Prescription: r.rx,
              })}
            {!doc &&
              ["Booked", "Confirmed", "Checked-in"].includes(r.status) && (
                <footer>
                  <button
                    className="danger"
                    disabled={busy}
                    onClick={() => {
                      if (confirm("Cancel this appointment?"))
                        void save("status", { id: r.id, status: "Cancelled" });
                    }}
                  >
                    Cancel appointment
                  </button>
                  {r.status === "Booked" && (
                    <button
                      disabled={busy}
                      onClick={() =>
                        save("status", { id: r.id, status: "Confirmed" })
                      }
                    >
                      Confirm booking
                    </button>
                  )}
                  {r.status !== "Checked-in" && (
                    <button
                      disabled={busy}
                      className="primary"
                      onClick={() =>
                        save("status", { id: r.id, status: "Checked-in" })
                      }
                    >
                      Check in
                    </button>
                  )}
                </footer>
              )}
            {(doc || admin) &&
              r.status === "Checked-in" &&
              wrap(
                "consult",
                <>
                  {area("Symptoms", "symptoms")}
                  {area("Diagnosis", "diagnosis")}
                  {area("Visit notes", "notes")}
                  {area("Advice", "advice")}
                  {area(
                    "Prescription items · one per line (optional)",
                    "rx",
                    true,
                  )}
                </>,
                "Complete consultation",
                { id: r.id, patient: r.patient },
                "Complete and lock this consultation?",
              )}
            {doc && ["Booked", "Confirmed"].includes(r.status) && (
              <p className="empty">
                Waiting for reception to check in this patient.
              </p>
            )}
          </>
        );
      case "Bed":
      case "Add bed":
        return (
          <>
            {r && details({ Location: location(r), Status: r.status })}
            {admin &&
              wrap(
                "bed",
                <>
                  {!r && (
                    <>
                      <Field name="ward" label="Ward" maxLength={40} />
                      <Field name="room" label="Room" maxLength={20} />
                      <Field name="number" label="Bed number" maxLength={10} />
                    </>
                  )}
                  <Field
                    name="status"
                    label="Bed status"
                    options={conditions}
                    value={r?.status || "Available"}
                  />
                </>,
                "Save bed",
                { id: r?.id },
              )}
            {r?.status === "Available" && (
              <footer>
                {add("Admit patient", () => open("Admit patient", r))}
              </footer>
            )}
          </>
        );
      case "Add charge":
        return wrap(
          "line",
          <>
            <Field
              wide
              name="category"
              label="Service"
              options={Object.keys(rates)}
              value={category}
              onChange={(e) => rate(e.target.value as keyof typeof rates)}
            />
            <Field wide name="description" label="Description" />
            <Field
              name="qty"
              label="Quantity"
              type="number"
              min={1}
              max={1000}
              value={1}
            />
            <Field
              key={category}
              name="rate"
              label="Unit rate (₹)"
              type="number"
              step={0.01}
              min={0.01}
              max={9999999.99}
              value={rates[category]}
            />
          </>,
          "Add charge",
          { stay: m.stay },
          "Post this charge to the bill?",
        );
      case "Review payment": {
        const payment = m.payment!;
        const amount = Math.round(Number(payment.amount) * 100);
        return (
          <div className="receipt">
            <div className="receipt-body">
              <h2>Confirm receipt of this payment?</h2>
              <div className="received">{money(amount)}</div>
              <dl>
                <div>
                  <dt>Patient</dt>
                  <dd>{patient(r.patient).name}</dd>
                </div>
                <div>
                  <dt>Invoice</dt>
                  <dd>IN-{r.id}</dd>
                </div>
                <div>
                  <dt>Payment method</dt>
                  <dd>{payment.mode}</dd>
                </div>
                {payment.reference && (
                  <div>
                    <dt>Reference</dt>
                    <dd>{payment.reference}</dd>
                  </div>
                )}
                <div>
                  <dt>Balance after payment</dt>
                  <dd>{money(invoice(d, r.id).due - amount)}</dd>
                </div>
              </dl>
            </div>
            <footer>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  fail("");
                  setModal({ ...m, kind: "Record payment" });
                }}
              >
                Go back
              </button>
              <button
                type="button"
                className="primary"
                disabled={busy}
                onClick={() => save("pay", { ...payment, stay: r.id })}
              >
                {busy ? "Recording…" : "Confirm payment"}
              </button>
            </footer>
          </div>
        );
      }
      case "Record payment": {
        const due = invoice(d, r.id).due / 100;
        return (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const fields = new FormData(event.currentTarget);
              const payment = {
                amount: String(fields.get("amount")),
                mode: String(fields.get("mode")),
                reference: String(fields.get("reference") || "").trim(),
              };
              fail("");
              setModal({ ...m, kind: "Review payment", payment });
            }}
          >
            <div className="grid">
              <Field
                name="amount"
                label="Amount (₹)"
                type="number"
                min={0.01}
                max={due}
                step={0.01}
                value={m.payment?.amount ?? due}
              />
              <Field
                name="mode"
                label="Payment mode"
                value={m.payment?.mode}
                options={["Cash", "UPI", "Card", "Bank transfer"]}
              />
              <Field
                name="reference"
                label="Reference (optional)"
                value={m.payment?.reference}
                wide
                required={false}
              />
            </div>
            <footer>
              <button type="button" onClick={() => setModal(undefined)}>
                Cancel
              </button>
              <button className="primary" disabled={busy}>
                Review payment
              </button>
            </footer>
          </form>
        );
      }
      case "Discharge": {
        const b = invoice(d, r.id);
        return (
          <>
            {details({
              Patient: patient(r.patient).name,
              "Final bill": money(b.total),
              Paid: money(b.paid),
              Outstanding: money(b.due),
            })}
            {b.due || !b.total ? (
              <div className="blocked">
                <h3>Discharge blocked</h3>
                <p>
                  {b.due
                    ? "Collect " + money(b.due) + " before releasing this bed."
                    : "Add and settle the admission charges first."}
                </p>
                <button
                  onClick={() =>
                    b.due
                      ? open("Record payment", r)
                      : open(
                          "Add charge",
                          undefined,
                          undefined,
                          undefined,
                          r.id,
                        )
                  }
                >
                  {b.due ? "Record payment" : "Add charge"}
                </button>
              </div>
            ) : (
              wrap(
                "discharge",
                <>
                  <Field
                    wide
                    type="datetime-local"
                    name="discharged"
                    label="Discharge time · IST"
                    min={r.at}
                    max={clock()}
                    value={clock()}
                  />
                  {area("Final diagnosis", "diagnosis")}
                  {area("Discharge summary", "summary")}
                  {area("Advice", "advice")}
                  {area("Follow-up", "followup")}
                </>,
                "Finalise discharge",
                { stay: r.id },
                "Finalise discharge and release this bed?",
              )
            )}
          </>
        );
      }
    }
  }
  return (
    <>
      <header>
        <div>
          <Brand />
          {self ? (
            <strong className="portal-name">Patient portal</strong>
          ) : (
            <nav>
              {Object.entries(routes)
                .filter(
                  ([k]) => !doc || ["Patients", "Appointments"].includes(k),
                )
                .map(([k, Icon]) => (
                  <button
                    key={k}
                    aria-current={
                      (page === "Patient"
                        ? "Patients"
                        : page === "Invoice"
                          ? "Billing"
                          : page) === k
                        ? "page"
                        : undefined
                    }
                    onClick={() => go(k)}
                  >
                    <Icon size={17} />
                    {k}
                  </button>
                ))}
            </nav>
          )}
          <div className="account">
            {doc ? "Dr " + doctor(user.doctor).name : user.role}
            <button
              aria-label="Sign out"
              title="Sign out"
              disabled={busy}
              onClick={() => save("logout")}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>
      <main className="desk">
        <div className="strip">
          <span>
            Harbour Medical Centre <i /> Demo
          </span>
          <span>
            {new Date(today + "T12:00").toLocaleDateString("en-GB", {
              weekday: "short",
              day: "numeric",
              month: "short",
              year: "numeric",
            })}{" "}
            · IST
            <button
              className="plain"
              title="Refresh"
              aria-label="Refresh"
              disabled={busy}
              onClick={load}
            >
              <RefreshCw size={15} />
            </button>
          </span>
        </div>
        {busy && !modal && <progress aria-label="Updating" />}
        {!modal && warning}
        {notice && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}
        {self ? (
          <Portal
            key={user.email}
            d={d}
            book={() => open("Book appointment")}
            cancel={(id) => save("cancel", { id })}
            busy={busy}
          />
        ) : (
          content()
        )}
      </main>
      {modal && (
        <Dialog
          key={modal.kind}
          title={modal.kind === "Review payment" ? "Harbour" : modal.kind}
          close={() => {
            if (!busy) {
              setModal(undefined);
              fail("");
            }
          }}
        >
          {form(modal)}
          {warning}
        </Dialog>
      )}
    </>
  );
}
