"use client";
import { useState } from "react";
import {
  CalendarDays,
  Printer,
  ArrowRight,
  ReceiptText,
  Clock3,
  FileText,
} from "lucide-react";
import { Snapshot, Row, invoice, money, uhid, clock, stamp } from "./model";
const day = (v: string) =>
  new Date(v.slice(0, 10) + "T12:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
type Props = {
  d: Snapshot;
  book: () => void;
  cancel: (id: number) => void;
  busy: boolean;
};
export function Portal({ d, book, cancel, busy }: Props) {
  const [tab, select] = useState("Appointments");
  const [paper, show] = useState<{ visit?: Row; stay?: Row }>({});
  const p = d.patients[0],
    doctor = (id: number) => d.doctors.find((r) => r.id === id)!;
  const next = d.visits.find(
    (v) =>
      v.status === "Checked-in" ||
      (["Booked", "Confirmed"].includes(v.status) && v.slot > clock()),
  );
  const visits = d.visits.slice().reverse(),
    notes = visits.filter((v) => v.status === "Completed");
  const { visit: v, stay: s } = paper;
  if (v || s) {
    const b = s ? invoice(d, s.id) : null;
    return (
      <>
        <div className="heading">
          <button onClick={() => show({})}>Back to my records</button>
          <button className="primary" onClick={() => window.print()}>
            <Printer size={16} />
            Print / Save PDF
          </button>
        </div>
        <section className="document">
          <small>HARBOUR MEDICAL CENTRE &nbsp; / &nbsp; TRAINING COPY</small>
          <h1>
            {v
              ? "Visit summary & prescription"
              : "Inpatient bill · IN-" + s?.id}
          </h1>
          <p>
            {p.name} · {uhid(p.id)} · {p.dob}
          </p>
          {v && (
            <>
              <p>
                Dr {doctor(v.doctor).name} · {v.department} · {stamp(v.slot)}{" "}
                IST
              </p>
              <dl>
                {[
                  ["Diagnosis", v.diagnosis],
                  ["Advice", v.advice],
                  ["Prescription", v.rx || "No items recorded"],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
          {s && b && (
            <>
              <p>
                Dr {doctor(s.doctor).name} · {s.department} · Admitted{" "}
                {stamp(s.at)}
              </p>
              <div className="scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>Quantity</th>
                      <th>Rate</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {b.lines.map((i) => (
                      <tr key={i.id}>
                        <td>
                          {i.category} · {i.description}
                        </td>
                        <td>{i.qty}</td>
                        <td>{money(i.rate)}</td>
                        <td>{money(i.qty * i.rate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="summary">
                <div>
                  Grand total <b>{money(b.total)}</b>
                </div>
                {b.payments.map((r) => (
                  <div key={r.id}>
                    Paid · {r.mode} · {stamp(r.paid)} <b>{money(r.amount)}</b>
                  </div>
                ))}
                <div>
                  Outstanding <b>{money(b.due)}</b>
                </div>
              </div>
              {s.discharged && (
                <>
                  <h2>Discharged · {stamp(s.discharged)}</h2>
                  <dl>
                    {[
                      ["Diagnosis", s.diagnosis],
                      ["Summary", s.summary],
                      ["Advice", s.advice],
                      ["Follow-up", s.followup],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              )}
            </>
          )}
        </section>
      </>
    );
  }
  return (
    <>
      <div className="heading">
        <h1>My care</h1>
        <button className="primary" onClick={book}>
          <CalendarDays size={16} />
          Book appointment
        </button>
      </div>
      <div className="patient-layout">
        <div>
          <section className="ticket">
            <div>
              <small>{next ? "NEXT VISIT" : "APPOINTMENTS"}</small>
              <h2>
                {next ? "Dr " + doctor(next.doctor).name : "No upcoming visits"}
              </h2>
              <p>
                {next
                  ? next.department
                  : "Choose a doctor and a free time to book your next visit."}
              </p>
              {next && (
                <span className="badge" data-status={next.status}>
                  {next.status}
                </span>
              )}
            </div>
            {next ? (
              <div className="stub">
                <strong>{day(next.slot)}</strong>
                <span>
                  <Clock3 size={16} /> {next.slot.slice(11)} IST
                </span>
              </div>
            ) : (
              <button className="stub" onClick={book}>
                Find a time <ArrowRight size={16} />
              </button>
            )}
          </section>
          <section>
            <div className="records">
              {[
                ["Appointments", CalendarDays],
                ["Visit notes", FileText],
                ["Bills & discharge", ReceiptText],
              ].map(([label, Icon]) => (
                <button
                  key={String(label)}
                  aria-pressed={tab === label}
                  onClick={() => select(String(label))}
                >
                  <Icon size={16} />
                  {String(label)}
                </button>
              ))}
            </div>
            {tab === "Appointments" &&
              (visits.length ? (
                visits.map((r) => (
                  <div className="record" key={r.id}>
                    <div>
                      <strong>
                        {day(r.slot)} · {r.slot.slice(11)} IST
                      </strong>
                      <p>
                        Dr {doctor(r.doctor).name} · {r.department}
                      </p>
                    </div>
                    <span className="badge" data-status={r.status}>
                      {r.status}
                    </span>
                    {["Booked", "Confirmed"].includes(r.status) &&
                      r.slot > clock() && (
                        <button
                          className="danger"
                          disabled={busy}
                          onClick={() => {
                            if (
                              confirm(
                                "Cancel this appointment and release the time slot?",
                              )
                            )
                              cancel(r.id);
                          }}
                        >
                          Cancel
                        </button>
                      )}
                    {r.status === "Completed" && (
                      <button onClick={() => show({ visit: r })}>
                        Summary
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <p className="empty">
                  Your booked appointments will appear here.
                </p>
              ))}
            {tab === "Visit notes" &&
              (notes.length ? (
                notes.map((r) => (
                  <div key={r.id} className="record">
                    <div>
                      <strong>
                        {day(r.slot)} · Dr {doctor(r.doctor).name}
                      </strong>
                      <p>{r.diagnosis}</p>
                    </div>
                    <button onClick={() => show({ visit: r })}>
                      View prescription
                    </button>
                  </div>
                ))
              ) : (
                <p className="empty">
                  After a completed visit, you can print your summary here.
                </p>
              ))}
            {tab === "Bills & discharge" &&
              (d.stays.length ? (
                d.stays
                  .slice()
                  .reverse()
                  .map((r) => (
                    <div className="record" key={r.id}>
                      <div>
                        <strong>
                          IN-{r.id} · {day(r.at)}
                        </strong>
                        <p>
                          {r.discharged ? "Discharged" : "Admitted"} ·{" "}
                          {money(invoice(d, r.id).due)} due
                        </p>
                      </div>
                      <button onClick={() => show({ stay: r })}>
                        View bill
                      </button>
                    </div>
                  ))
              ) : (
                <p className="empty">No hospital admissions on record.</p>
              ))}
          </section>
        </div>
        <section className="identity">
          <small>PATIENT RECORD</small>
          <h2>{p.name}</h2>
          <code>{uhid(p.id)}</code>
          <dl>
            {[
              ["Date of birth", day(p.dob)],
              ["Phone", p.phone],
              ["Email", d.user.email],
              ["Emergency contact", p.emergency],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p>Contact reception to correct these details.</p>
        </section>
      </div>
    </>
  );
}
