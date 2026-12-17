import {
  CalendarDays,
  Clock3,
  FileText,
  Moon,
  Pause,
  Play,
  Stethoscope,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Campus from "./Campus";

export type Entrance = "home" | "patient" | "register" | "staff";
const guides = [
  {
    title: "Book a visit",
    Icon: CalendarDays,
    description: "Choose a doctor and time",
    copy: [
      "Sign in to your patient account or register to receive your hospital ID.",
      "Choose Book appointment, then select your doctor and date. Available half-hour slots are shown in Indian Standard Time.",
      "Select a time, describe the reason for your visit and confirm. You can cancel a future booking under Appointments.",
    ],
  },
  {
    title: "Check in",
    Icon: Clock3,
    description: "What to do on arrival",
    copy: [
      "Find your hospital ID under Patient record. It begins with HB.",
      "Give your ID and appointment time to reception. Staff can find the visit by name, phone or hospital ID.",
      "After check-in, the assigned doctor can open your consultation. The completed visit will appear under Visit notes.",
    ],
  },
  {
    title: "Find your records",
    Icon: FileText,
    description: "Prescriptions, bills and summaries",
    copy: [
      "Sign in and open Visit notes for your completed consultations. Choose View prescription to see the advice and prescription items.",
      "Open Bills & discharge to review room charges, receipts and any amount due. Your discharge summary appears after the hospital completes discharge.",
      "Choose Print / Save PDF to keep a copy.",
    ],
  },
];
export function Welcome({
  logo,
  enter,
  warning,
}: {
  logo: ReactNode;
  enter: (view: Entrance) => void;
  warning: ReactNode;
}) {
  const [night, setNight] = useState(false);
  const [paused, setPaused] = useState(false);
  const [index, select] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const m = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!m) return;
    const sync = () => setPaused(m.matches);
    sync();
    m.addEventListener?.("change", sync);
    return () => m.removeEventListener?.("change", sync);
  }, []);
  const guide = guides[index];
  return (
    <main
      className={
        "welcome" + (night ? " night" : "") + (paused ? " paused" : "")
      }
    >
      <div className="welcome-top">
        {logo}
        <div className="top-actions">
          <button
            className="theme-toggle"
            title={night ? "Day view" : "Night view"}
            aria-label={night ? "Day view" : "Night view"}
            onClick={() => setNight((v) => !v)}
          >
            {night ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <button className="staff-door" onClick={() => enter("staff")}>
            <Stethoscope size={18} />
            Staff sign in
          </button>
        </div>
      </div>
      <div className="arrival">
        <div className="welcome-copy">
          <div className="welcome-label">Patient portal</div>
          <h1>
            Harbour
            <br />
            Medical Centre
          </h1>
          <p>
            Book an appointment, review your doctor’s advice or check a hospital
            bill.
          </p>
          <div className="welcome-actions">
            <button className="access" onClick={() => enter("patient")}>
              <UserRound size={19} />
              Patient sign in
            </button>
            <button className="new-patient" onClick={() => enter("register")}>
              Register as a patient
            </button>
          </div>
          {warning}
        </div>
        <div className="scene">
          <Campus />
          <button
            className="motion"
            title={paused ? "Play animation" : "Pause animation"}
            aria-label={paused ? "Play animation" : "Pause animation"}
            onClick={() => setPaused((v) => !v)}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        </div>
      </div>
      <div className="guide-wrap">
        <nav className="guide-options" aria-label="Patient guide">
          {guides.map(({ Icon, title, description }, i) => (
            <button
              key={title}
              onClick={() => {
                select(i);
                dialog.current?.showModal();
              }}
            >
              <Icon size={26} strokeWidth={1.65} />
              <span>
                <strong>{title}</strong>
                <small>{description}</small>
              </span>
            </button>
          ))}
        </nav>
      </div>
      <div className="entry-foot">
        <span>Harbour Medical Centre</span>
        <span>Demo environment · Sample records only</span>
      </div>
      <dialog className="visit-help" ref={dialog} aria-labelledby="guide-title">
        <div className="bar">
          <h2 id="guide-title">{guide.title}</h2>
          <button
            className="plain"
            aria-label="Close guide"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <ol>
          {guide.copy.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <footer>
          <button onClick={() => dialog.current?.close()}>Close</button>
          <button className="primary" onClick={() => enter("patient")}>
            Patient sign in
          </button>
        </footer>
      </dialog>
    </main>
  );
}
