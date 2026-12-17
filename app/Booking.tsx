"use client";
import { useEffect, useState } from "react";
import { clock, Row } from "./model";
import { ChevronLeft, ChevronRight } from "lucide-react";

function shift(day: string, delta: number) {
  return new Date(Date.parse(day + "T00:00:00Z") + delta * 86400000)
    .toISOString()
    .slice(0, 10);
}
export function Booking({
  doctors,
  initial,
  patient = false,
}: {
  doctors: Row[];
  initial: number;
  patient?: boolean;
}) {
  const [id, pick] = useState(initial || doctors[0].id);
  const dr = doctors.find((d) => d.id === id)!;
  const now = clock(),
    today = now.slice(0, 10);
  const [day, select] = useState(
    patient && now.slice(11) >= dr.end ? shift(today, 1) : today,
  );
  const [state, update] = useState<{
    key: string;
    taken: string[];
    local: string;
  } | null>(null);
  const [failed, error] = useState(false),
    [revision, retry] = useState(0);
  const key = day + "-" + id + "-" + revision;
  useEffect(() => {
    const controller = new AbortController();
    error(false);
    if (day && day >= today)
      fetch("/api/desk?availability=" + day + "&doctor=" + id, {
        cache: "no-store",
        signal: controller.signal,
      })
        .then(async (r) => {
          if (!r.ok) throw Error();
          const json = (await r.json()) as { taken: string[]; local: string };
          if (!controller.signal.aborted) update({ ...json, key });
        })
        .catch(() => {
          if (!controller.signal.aborted) error(true);
        });
    return () => controller.abort();
  }, [id, key, day, today]);
  const choices = [];
  for (let i = 0; i < 48; i++) {
    const t =
      String(Math.floor(i / 2)).padStart(2, "0") + (i % 2 ? ":30" : ":00");
    if (
      t >= dr.start &&
      t < dr.end &&
      !state?.taken.includes(t) &&
      (!patient || day + "T" + t > (state?.local || now))
    )
      choices.push(t);
  }
  return (
    <>
      <label className="wide">
        Doctor & department
        <select
          name="doctor"
          value={id}
          onChange={(e) => pick(Number(e.target.value))}
        >
          {doctors.map((d) => (
            <option value={d.id} key={d.id}>
              Dr {d.name} · {d.department}
            </option>
          ))}
        </select>
      </label>
      <div className="dates wide">
        <button
          type="button"
          aria-label="Previous date"
          disabled={!day || day <= today}
          onClick={() => select(shift(day, -1))}
        >
          <ChevronLeft size={16} />
        </button>
        <label>
          Appointment date
          <input
            required
            type="date"
            name="date"
            min={today}
            value={day}
            onChange={(e) => select(e.target.value)}
          />
        </label>
        <button
          type="button"
          aria-label="Next date"
          disabled={!day}
          onClick={() => select(shift(day, 1))}
        >
          <ChevronRight size={16} />
        </button>
      </div>
      <fieldset className="slots wide" key={key}>
        <legend>Available times · IST</legend>
        {!day || day < today ? (
          <p>Choose today or later.</p>
        ) : failed ? (
          <button type="button" onClick={() => retry(revision + 1)}>
            Retry loading times
          </button>
        ) : state?.key !== key ? (
          <p role="status">Checking availability…</p>
        ) : choices.length ? (
          <div>
            {choices.map((t) => (
              <label key={t}>
                <input type="radio" name="time" required value={t} />
                <span>{t}</span>
              </label>
            ))}
          </div>
        ) : (
          <p>
            No more times on this date.{" "}
            <button type="button" onClick={() => select(shift(day, 1))}>
              Try next day
            </button>
          </p>
        )}
      </fieldset>
      <label className="wide">
        Reason for visit
        <textarea name="reason" required maxLength={500} />
      </label>
    </>
  );
}
