import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import { pbkdf2Sync, randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { handle } from "../db/desk.mjs";
const db = new DatabaseSync(":memory:");
for (const file of readdirSync("drizzle")
  .filter((x) => x.endsWith(".sql"))
  .sort())
  db.exec(readFileSync("drizzle/" + file, "utf8"));
const adapter = {
  prepare(q) {
    const statement = db.prepare(q);
    let args = [];
    return {
      bind(...a) {
        args = a;
        return this;
      },
      first() {
        return statement.get(...args);
      },
      run() {
        return statement.run(...args);
      },
      all() {
        return { results: statement.all(...args) };
      },
    };
  },
  batch(work) {
    db.exec("BEGIN");
    try {
      const result = work.map((w) => w.all());
      db.exec("COMMIT");
      return result;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  },
};
const password = randomUUID(),
  hash =
    "test:" +
    pbkdf2Sync(password, "test", 100000, 32, "sha256").toString("hex");
async function workerTest() {
  const { Miniflare } = await import("miniflare");
  const mf = new Miniflare({
    modules: [
      "index.js",
      ...readdirSync("dist/server", { recursive: true }).filter(
        (f) => f.endsWith(".js") && f !== "index.js",
      ),
    ].map((f) => ({ type: "ESModule", path: "dist/server/" + f })),
    modulesRules: [{ type: "ESModule", include: ["**/*.js"] }],
    compatibilityDate: "2026-05-15",
    compatibilityFlags: ["nodejs_compat"],
    d1Databases: ["DB"],
  });

  const database = await mf.getD1Database("DB");
  for (const file of readdirSync("drizzle")
    .filter((f) => f.endsWith(".sql"))
    .sort())
    for (const q of readFileSync("drizzle/" + file, "utf8").split(
      "--> statement-breakpoint",
    ))
      await database.prepare(q.trim()).run();

  const send = async (req) =>
    mf.dispatchFetch(req.url, {
      method: req.method,
      headers: req.headers,
      body: req.method === "POST" ? await req.text() : undefined,
    });
  await mf.dispatchFetch("https://test.invalid/api/desk", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Desk": "1" },
    body: JSON.stringify({
      action: "login",
      email: "test@example.invalid",
      password,
    }),
  });
  await database.prepare("UPDATE users SET hash=?").bind(hash).run();
  return { send, database, mf };
}
const worker = process.argv.includes("--worker") ? await workerTest() : null;
try {
  let cookie = "",
    checks = 0;
  async function call(action, values = {}, status = 200, query = "") {
    const req = new Request("https://test.invalid/api/desk" + query, {
      method: action ? "POST" : "GET",
      headers: { cookie, "Content-Type": "application/json", "X-Desk": "1" },
      body: action ? JSON.stringify({ action, ...values }) : undefined,
    });
    const res = worker
      ? await worker.send(req)
      : await handle(req, adapter, {
          Admin: hash,
          Doctor: hash,
          Reception: hash,
        });
    const data = await res.json();
    assert.equal(res.status, status, String(action) + " " + (data.error || ""));
    if (res.headers.has("set-cookie"))
      cookie = res.headers.get("set-cookie").split(";")[0];
    checks++;
    return data;
  }
  const login = (role) =>
    call("login", { email: role + "@harbour.test", password });
  await call(null, {}, 401);
  await call("login", { email: "admin@harbour.test", password: "wrong" }, 401);
  await login("reception");
  await call("doctor", {}, 403);
  await call("pay", {}, 403);
  const demographic = {
    name: "Sample Person",
    gender: "Other",
    dob: "2000-01-01",
    address: "Example",
    phone: "0000001234",
    emergency: "Example contact",
  };
  await call("patient", { ...demographic, phone: "00" }, 400);
  const patient = (await call("patient", demographic)).id;
  await call("patient", {
    ...demographic,
    id: patient,
    name: "Sample Patient",
  });
  const now = (await call()).local;
  const visit = {
    patient,
    doctor: 1,
    slot: now.slice(0, 10) + "T16:00",
    reason: "Review",
  };
  await call("visit", { ...visit, slot: now.slice(0, 10) + "T22:00" }, 409);
  const { id } = await call("visit", visit);
  await call("visit", visit, 409);
  await call("status", { id, status: "Confirmed" });
  await call("status", { id, status: "Checked-in" });
  const other = await call("visit", { ...visit, doctor: 2 });
  await call("status", { id: other.id, status: "Checked-in" });
  const note = {
    id,
    diagnosis: "Example",
    advice: "Demo",
    notes: "Example",
    symptoms: "Demo",
    rx: "Example",
  };
  await call("consult", note, 403);
  await login("doctor");
  assert.ok((await call()).visits.every((v) => v.doctor === 1));
  await call("consult", { ...note, id: other.id }, 409);
  await call("consult", note);
  await call("consult", note, 409);
  await login("admin");
  assert.equal(
    (await call()).visits.find((v) => v.id === id).status,
    "Completed",
  );
  const admission = {
    patient,
    doctor: 1,
    bed: 2,
    at: now,
    reason: "Observation",
  };
  const stay = (await call("admit", admission)).id;
  await call("admit", { ...admission, patient: 2 }, 409);
  await call("admit", { ...admission, bed: 5 }, 409);
  await call("bed", { id: 2, status: "Cleaning" }, 409);
  await call("admit", { ...admission, bed: 11, patient: 2 }, 409);
  const discharge = {
    ...note,
    stay,
    summary: "Example",
    followup: "Review",
    discharged: now,
  };
  await call("discharge", discharge, 409);
  const item = {
    stay,
    category: "Room / bed",
    rate: "1500",
    qty: 2,
    description: "Room",
  };
  await call("line", item);
  await call("line", { ...item, category: "Lab", rate: "99.95", qty: 1 });
  await call("discharge", discharge, 409);
  const payment = { stay, mode: "Cash", amount: "1000" };
  await call("pay", payment);
  await call("discharge", discharge, 409);
  await call("pay", { ...payment, amount: "2100" }, 409);
  await call("pay", { ...payment, amount: "2099.95" });
  await call("discharge", discharge);
  await call("line", item, 409);
  await call("admit", { ...admission, patient: 2 });
  await call("logout");
  await call(null, {}, 401);
  await login("admin");
  const profile = {
    ...demographic,
    email: "one@example.test",
    password,
    role: "Admin",
  };
  const previous = (await call()).patients.length;
  await call("register", { ...profile, password: "short" }, 400);
  await call("register", profile);
  const mine = await call();
  const myId = mine.patients[0].id;
  assert.equal(mine.user.role, "Patient");
  assert.equal(mine.patients.length, 1);
  assert.equal(
    mine.visits.length +
      mine.beds.length +
      mine.stays.length +
      mine.lines.length +
      mine.payments.length,
    0,
  );
  await call("register", profile, 409);
  await call("admit", admission, 403);
  await call("staff", { ...profile, role: "Reception" }, 403);
  await call("patient", demographic, 403);
  await call("visit", visit, 403);
  const tomorrow = new Date(Date.parse(now.slice(0, 10) + "T12:00Z") + 86400000)
    .toISOString()
    .slice(0, 10);
  const appointment = {
    doctor: 1,
    slot: tomorrow + "T13:00",
    reason: "Follow-up",
  };
  const future = (await call("visit", appointment)).id;
  const query = "?availability=" + tomorrow + "&doctor=1";
  assert.deepEqual((await call(null, {}, 200, query)).taken, ["13:00"]);
  await call("register", { ...profile, email: "two@example.test" });
  assert.equal((await call()).visits.length, 0);
  await call("cancel", { id: future }, 409);
  await call("visit", appointment, 409);
  await call("login", profile);
  await call("cancel", { id: future });
  assert.deepEqual((await call(null, {}, 200, query)).taken, []);
  const booked = (await call("visit", appointment)).id;
  await login("admin");
  assert.equal((await call()).patients.length, previous + 2);
  await call("status", { id: booked, status: "Checked-in" });
  await call("consult", { ...note, id: booked });
  const linked = (await call("admit", { ...admission, patient: myId, bed: 5 }))
    .id;
  await call("line", { ...item, stay: linked });
  await call("pay", { ...payment, stay: linked, amount: "3000" });
  await call("discharge", { ...discharge, stay: linked });
  await call("login", profile);
  const history = await call();
  assert.equal(history.visits.find((v) => v.id === booked).rx, note.rx);
  assert.equal(history.visits.find((v) => v.id === booked).notes, undefined);
  assert.deepEqual(
    history.stays.map((s) => s.id),
    [linked],
  );
  assert.equal(history.stays[0].summary, discharge.summary);
  assert.deepEqual(
    history.payments.map((r) => r.amount),
    [300000],
  );
  await call("login", { email: "two@example.test", password });
  const isolated = await call();
  assert.equal(
    isolated.payments.length +
      isolated.stays.length +
      isolated.lines.length +
      isolated.visits.length,
    0,
  );
  await login("admin");
  const dr = (
    await call("doctor", {
      name: "New Clinician",
      speciality: "Care",
      department: "General",
      start: "08:00",
      end: "12:00",
    })
  ).id;
  const staff = {
    email: "newdoc@example.test",
    role: "Doctor",
    doctor: dr,
    password,
  };
  await call("staff", staff);
  await call("staff", { ...staff, email: "duplicate@example.test" }, 409);
  await call("login", staff);
  assert.equal((await call()).user.doctor, dr);
  await login("admin");
  await call("staff", {
    role: "Reception",
    email: "desk@example.test",
    password,
  });
  await call("login", { email: "desk@example.test", password });
  await call("discharge", discharge, 403);
  await login("admin");
  if (worker)
    await worker.database.prepare("UPDATE sessions SET expires=0").run();
  else db.exec("UPDATE sessions SET expires=0");
  await call(null, {}, 401);
  if (worker) await worker.database.prepare("DROP TABLE sessions").run();
  else db.close();
  await call(null, {}, 503);
  console.log(checks + " API checks passed");
} finally {
  if (worker) await worker.mf.dispose();
}
