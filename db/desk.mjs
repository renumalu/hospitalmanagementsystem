import { upgradeReviewer } from "./reviewer-upgrade.mjs";
import { seed } from "./seed.mjs";
const encoder = new TextEncoder();
const hex = (b) =>
  Array.from(new Uint8Array(b), (n) => n.toString(16).padStart(2, "0")).join(
    "",
  );
const digest = async (s) =>
  hex(await crypto.subtle.digest("SHA-256", encoder.encode(s)));
async function derive(password, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const actual = hex(
    await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: encoder.encode(salt),
        iterations: 100000,
        hash: "SHA-256",
      },
      key,
      256,
    ),
  );
  return actual;
}
async function makeHash(password) {
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  return salt + ":" + (await derive(password, salt));
}
async function matches(password, stored) {
  const [salt, expected] = stored.split(":");
  const actual = await derive(password, salt);
  let diff = 0;
  for (let i = 0; i < 64; i++)
    diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  return !diff;
}
function respond(data, status = 200, cookie = "") {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      ...(cookie ? { "Set-Cookie": cookie } : {}),
    },
  });
}
function check(condition, error = "Invalid input.", status = 400) {
  if (!condition) throw respond({ error }, status);
}
const total =
  "(SELECT coalesce(sum(rate*qty),0) FROM lines WHERE stay=stays.id)";
const balance =
  total + "-(SELECT coalesce(sum(amount),0) FROM payments WHERE stay=stays.id)";
export async function handle(req, db, accounts) {
  try {
    const url = new URL(req.url),
      now = Date.now(),
      local = new Date(now + 19800000).toISOString().slice(0, 16),
      today = local.slice(0, 10);
    const sql = (q, ...args) =>
      args.length ? db.prepare(q).bind(...args) : db.prepare(q);
    const one = (...args) => sql(...args).first();
    if (req.method === "GET" && url.searchParams.has("health")) {
      await one("SELECT id FROM users LIMIT 1");
      return respond({ ok: true });
    }
    const post = req.method === "POST";
    let body = {};
    if (post) {
      check(
        req.headers.get("x-desk") === "1" &&
          req.headers.get("content-type")?.startsWith("application/json") &&
          (!req.headers.get("sec-fetch-site") ||
            ["same-origin", "none"].includes(
              req.headers.get("sec-fetch-site"),
            )),
        "Request rejected.",
        403,
      );
      const raw = await req.text();
      check(raw.length < 25000, "Form too large.");
      try {
        body = JSON.parse(raw);
      } catch {
        check(false);
      }
      check(body && typeof body === "object");
    }
    const action = body.action;
    function field(key, max = 120, optional = false) {
      const s = typeof body[key] === "string" ? body[key].trim() : "";
      check(
        (optional || s) && s.length <= max,
        "Check " + key + " (maximum " + max + " characters).",
      );
      return s;
    }
    function number(key, max = 2147483647) {
      check(
        typeof body[key] === "number" || typeof body[key] === "string",
        "Check " + key + ".",
      );
      const n = Number(body[key]);
      check(Number.isInteger(n) && n > 0 && n <= max, "Check " + key + ".");
      return n;
    }
    function money(key) {
      const s = field(key);
      check(
        /^\d{1,12}(\.\d{1,2})?$/.test(s) &&
          +s > 0 &&
          (key !== "rate" || +s < 10000000),
        "Enter a positive amount with up to two decimal places.",
      );
      return Math.round(+s * 100);
    }
    function choice(key, options) {
      const s = field(key);
      check(options.includes(s), "Choose a valid " + key + ".");
      return s;
    }
    function date(key, day = false) {
      const s = field(key),
        d = new Date(s + (day ? "T00:00" : "") + ":00Z");
      check(
        !isNaN(+d) &&
          d.toISOString().slice(0, day ? 10 : 16) === s &&
          s >= "1900-01-01",
        "Check " + key + " date.",
      );
      return s;
    }
    const cookie = (value, age) =>
      "harbour=" +
      value +
      "; HttpOnly; Path=/; SameSite=Lax; Max-Age=" +
      age +
      (url.protocol === "https:" ? "; Secure" : "");
    function demographics() {
      const dob = date("dob", true),
        phone = field("phone", 18);
      check(
        dob <= today && /^[+]?\d{7,15}$/.test(phone),
        "Check birth date and phone number.",
      );
      return [
        field("name"),
        dob,
        choice("gender", ["Female", "Male", "Other", "Undisclosed"]),
        phone,
        field("address", 400),
        field("emergency"),
      ];
    }
    function emailAddress() {
      const email = field("email").toLowerCase();
      check(
        /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email),
        "Enter a valid email address.",
      );
      return email;
    }
    function newPassword() {
      check(
        typeof body.password === "string" &&
          body.password.trim().length >= 10 &&
          body.password.length <= 150,
        "Use a password with 10 to 150 characters.",
      );
      return body.password;
    }
    if (action === "login" || action === "register") {
      const email = emailAddress(),
        password = body.password;
      check(
        typeof password === "string" &&
          password.length > 0 &&
          password.length <= 150,
        "Enter your password.",
      );
      if (!(await one("SELECT id FROM users LIMIT 1")))
        await seed(db, accounts, today);
      const key = await digest(
        (req.headers.get("cf-connecting-ip") || "local") +
          ":" +
          Math.floor(now / 600000),
      );
      await db.batch([
        sql("DELETE FROM attempts WHERE until<?", now),
        sql("DELETE FROM sessions WHERE expires<?", now),
      ]);
      const counter = await one(
        "INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count",
        key,
        now + 600000,
      );
      check(
        counter.count <= 30,
        "Too many attempts. Try again in ten minutes.",
        429,
      );
      if (action === "register") {
        const values = demographics();
        const hash = await makeHash(newPassword());
        // D1 executes the batch serially in one transaction. The newest patient is
        // the row just inserted here. The client cannot link a pre-existing UHID.
        await db.batch([
          sql(
            "INSERT INTO users(email,role,hash) VALUES(?,'Patient',?)",
            email,
            hash,
          ),
          sql(
            "INSERT INTO patients(name,dob,gender,phone,address,emergency,created) VALUES(?,?,?,?,?,?,?)",
            ...values,
            local,
          ),
          sql(
            "INSERT INTO portal(user,patient) SELECT id,(SELECT max(id) FROM patients) FROM users WHERE email=?",
            email,
          ),
        ]);
      }
      const user = await upgradeReviewer(
        await one("SELECT * FROM users WHERE email=?", email),
        accounts,
        db,
        digest,
      );
      check(
        (action === "register" ||
          (await matches(password, user?.hash || accounts.Admin))) &&
          user,
        "Email or password is incorrect.",
        401,
      );
      const token = hex(crypto.getRandomValues(new Uint8Array(32)));
      await sql(
        "INSERT INTO sessions VALUES(?,?,?)",
        await digest(token),
        user.id,
        now + 28800000,
      ).run();
      return respond({ ok: true }, 200, cookie(token, 28800));
    }
    const token = await digest(
      req.headers.get("cookie")?.match(/(?:^|; *)harbour=([a-f0-9]+)/)?.[1] ||
        "",
    );
    const user = await one(
      "SELECT role,doctor,email,portal.patient FROM sessions JOIN users ON users.id=sessions.user LEFT JOIN portal ON portal.user=users.id WHERE token=? AND expires>?",
      token,
      now,
    );
    check(user, "Please sign in again.", 401);
    if (post && body.actor !== undefined)
      check(
        body.actor === user.email,
        "The signed-in account changed. Reload before continuing.",
        401,
      );
    const admin = user.role === "Admin",
      doctor = user.role === "Doctor",
      self = user.role === "Patient";
    check(
      admin || doctor || user.role === "Reception" || (self && user.patient),
      "Account unavailable.",
      403,
    );
    if (!post && url.searchParams.has("availability")) {
      const day = url.searchParams.get("availability"),
        id = Number(url.searchParams.get("doctor"));
      check(
        /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isInteger(id) && id > 0,
        "Choose a date and a doctor.",
      );
      const rows = await sql(
        "SELECT slot FROM visits WHERE doctor=? AND slot>=? AND slot<? AND status<>'Cancelled'",
        id,
        day + "T00:00",
        day + "T24:00",
      ).all();
      return respond({
        taken: rows.results.map((v) => v.slot.slice(11)),
        local,
      });
    }
    if (!post) {
      const tables = [
        "patients",
        "visits",
        "doctors",
        "beds",
        "stays",
        "lines",
        "payments",
      ];
      const queries = tables.map((t) => {
        if (self) {
          const own = {
            patients: "SELECT * FROM patients WHERE id=?",
            visits:
              "SELECT id,patient,doctor,department,slot,reason,status,diagnosis,advice,rx FROM visits WHERE patient=? ORDER BY slot",
            beds: "SELECT * FROM beds WHERE id IN (SELECT bed FROM stays WHERE patient=?)",
            stays: "SELECT * FROM stays WHERE patient=? ORDER BY id",
            lines:
              "SELECT * FROM lines WHERE stay IN (SELECT id FROM stays WHERE patient=?)",
            payments:
              "SELECT * FROM payments WHERE stay IN (SELECT id FROM stays WHERE patient=?)",
          };
          if (t === "doctors")
            return sql("SELECT * FROM doctors ORDER BY name");
          return sql(own[t], user.patient);
        }
        if (admin && t === "doctors")
          return sql(
            "SELECT d.*,u.email AS login FROM doctors d LEFT JOIN users u ON d.id=u.doctor ORDER BY d.id",
          );
        if (doctor && t === "patients")
          return sql(
            "SELECT * FROM patients WHERE id IN (SELECT patient FROM visits WHERE doctor=?)",
            user.doctor,
          );
        if (doctor && t === "visits")
          return sql(
            "SELECT * FROM visits WHERE doctor=? ORDER BY slot",
            user.doctor,
          );
        if (doctor && !["doctors"].includes(t)) return sql("SELECT 1 WHERE 0");
        if (!admin && t === "visits")
          return sql(
            "SELECT id,patient,doctor,department,slot,reason,status FROM visits ORDER BY slot",
          );
        if (!admin && t === "stays")
          return sql(
            "SELECT id,patient,doctor,department,bed,at,reason,discharged FROM stays",
          );
        return sql(
          "SELECT * FROM " +
            t +
            " ORDER BY " +
            (t === "visits" ? "slot" : "id"),
        );
      });
      const rows = await db.batch(queries);
      return respond({
        user,
        local,
        ...Object.fromEntries(tables.map((t, i) => [t, rows[i].results])),
      });
    }
    if (action === "logout") {
      await sql("DELETE FROM sessions WHERE token=?", token).run();
      return respond({ ok: true }, 200, cookie("", 0));
    }
    check(
      admin ||
        (self
          ? ["visit", "cancel"].includes(action)
          : doctor
            ? action === "consult"
            : ["patient", "visit", "status", "admit"].includes(action)),
      "Your role cannot perform this action.",
      403,
    );
    const id = () => number("id");
    async function change(q, ...args) {
      const row = await one(q + " RETURNING id", ...args);
      check(
        row,
        "Record unavailable or changed. Refresh and check the selection.",
        409,
      );
      return respond({ ok: true, id: row.id });
    }
    if (action === "patient") {
      const values = demographics();
      return await (body.id
        ? change(
            "UPDATE patients SET name=?,dob=?,gender=?,phone=?,address=?,emergency=? WHERE id=?",
            ...values,
            id(),
          )
        : change(
            "INSERT INTO patients(name,dob,gender,phone,address,emergency,created) VALUES(?,?,?,?,?,?,?)",
            ...values,
            local,
          ));
    }
    if (action === "staff") {
      const email = emailAddress(),
        role = choice("role", ["Doctor", "Reception"]),
        hash = await makeHash(newPassword());
      if (role === "Doctor")
        return await change(
          "INSERT INTO users(email,hash,role,doctor) SELECT ?,?,?,id FROM doctors WHERE id=? AND NOT EXISTS(SELECT 1 FROM users WHERE doctor=doctors.id)",
          email,
          hash,
          role,
          number("doctor"),
        );
      return await change(
        "INSERT INTO users(email,hash,role) VALUES(?,?,?)",
        email,
        hash,
        role,
      );
    }
    if (action === "cancel" && self) {
      return await change(
        "UPDATE visits SET status='Cancelled' WHERE id=? AND patient=? AND status IN ('Confirmed','Booked') AND slot>?",
        id(),
        user.patient,
        local,
      );
    }
    if (action === "doctor") {
      const start = field("start"),
        end = field("end");
      check(
        [start, end].every((v) => /^([01]\d|2[0-3]):(00|30)$/.test(v)) &&
          start < end,
        "Choose half-hour boundaries with start before end.",
      );
      const values = [
        field("name"),
        field("department"),
        field("speciality"),
        start,
        end,
      ];
      return await (body.id
        ? change(
            "UPDATE doctors SET name=?,department=?,speciality=?,start=?,end=? WHERE id=?",
            ...values,
            id(),
          )
        : change(
            "INSERT INTO doctors(name,department,speciality,start,end) VALUES(?,?,?,?,?)",
            ...values,
          ));
    }
    if (action === "visit") {
      if (self && body.patient !== undefined)
        check(
          Number(body.patient) === user.patient,
          "Choose your own record.",
          403,
        );
      const slot = date("slot"),
        t = slot.slice(11);
      check(
        (self ? slot > local : slot.slice(0, 10) >= today) &&
          ["00", "30"].includes(t.slice(3)),
        "Choose today or later and a half-hour slot.",
      );
      return await change(
        "INSERT INTO visits(patient,doctor,department,slot,reason,status) SELECT ?,id,department,?,?,? FROM doctors WHERE id=? AND start<=? AND end>?",
        self ? user.patient : number("patient"),
        slot,
        field("reason", 500),
        "Booked",
        number("doctor"),
        t,
        t,
      );
    }
    if (action === "status") {
      const next = choice("status", ["Confirmed", "Checked-in", "Cancelled"]);
      return await change(
        "UPDATE visits SET status=? WHERE id=? AND status IN ('Booked','Confirmed','Checked-in') AND (status='Booked' OR ?='Cancelled' OR (status='Confirmed' AND ?='Checked-in'))",
        next,
        id(),
        next,
        next,
      );
    }
    if (action === "consult") {
      return await change(
        "UPDATE visits SET status='Completed',symptoms=?,diagnosis=?,notes=?,advice=?,rx=? WHERE id=? AND status='Checked-in' AND (?=1 OR doctor=?)",
        ...["symptoms", "diagnosis", "notes", "advice", "rx"].map((k) =>
          field(k, 2000, k === "rx"),
        ),
        id(),
        admin ? 1 : 0,
        user.doctor,
      );
    }
    if (action === "bed") {
      const status = choice("status", ["Available", "Maintenance", "Cleaning"]);
      return await (body.id
        ? change(
            "UPDATE beds SET status=? WHERE id=? AND NOT EXISTS(SELECT 1 FROM stays WHERE bed=beds.id AND discharged IS NULL)",
            status,
            id(),
          )
        : change(
            "INSERT INTO beds(ward,room,number,status) VALUES(?,?,?,?)",
            field("ward", 40),
            field("room", 20),
            field("number", 10),
            status,
          ));
    }
    if (action === "admit") {
      const at = date("at");
      check(at <= local, "Admission cannot be in the future.");
      return await change(
        "INSERT INTO stays(patient,doctor,department,bed,at,reason) SELECT ?,d.id,d.department,b.id,?,? FROM doctors d,beds b WHERE d.id=? AND b.id=? AND b.status='Available'",
        number("patient"),
        at,
        field("reason", 500),
        number("doctor"),
        number("bed"),
      );
    }
    const stay = number("stay");
    if (action === "line")
      return await change(
        "INSERT INTO lines(stay,category,description,qty,rate) SELECT id,?,?,?,? FROM stays WHERE id=? AND discharged IS NULL",
        choice("category", [
          "Consultation",
          "Room / bed",
          "Procedure",
          "Lab",
          "Pharmacy",
          "Other",
        ]),
        field("description"),
        number("qty", 1000),
        money("rate"),
        stay,
      );
    if (action === "pay") {
      const amount = money("amount");
      return await change(
        "INSERT INTO payments(stay,amount,mode,paid,reference) SELECT id,?,?,?,? FROM stays WHERE id=? AND discharged IS NULL AND " +
          balance +
          ">=?",
        amount,
        choice("mode", ["Cash", "UPI", "Card", "Bank transfer"]),
        local,
        field("reference", 120, true),
        stay,
        amount,
      );
    }
    if (action === "discharge") {
      const when = date("discharged");
      check(when <= local, "Discharge cannot be in the future.");
      const result = await one(
        "UPDATE stays SET discharged=?,diagnosis=?,summary=?,advice=?,followup=? WHERE id=? AND discharged IS NULL AND at<=? AND " +
          total +
          ">0 AND " +
          balance +
          "=0 RETURNING id",
        when,
        ...["diagnosis", "summary", "advice", "followup"].map((k) =>
          field(k, 2000),
        ),
        stay,
        when,
      );
      check(
        result,
        "Check discharge time and settle the itemised bill before discharge.",
        409,
      );
      return respond({ ok: true, id: stay });
    }
    check(false, "Unknown action.");
  } catch (e) {
    if (e instanceof Response) return e;
    const message = String(e);
    if (message.includes("users.email"))
      return respond(
        {
          error:
            "This email is already registered. Sign in or choose another email.",
        },
        409,
      );
    if (/UNIQUE|FOREIGN KEY|constraint/i.test(message))
      return respond(
        {
          error: message.includes("visits.")
            ? "This doctor already has a booking at that time."
            : "Bed, patient or record already in use. Refresh and try again.",
        },
        409,
      );
    return respond(
      { error: "Database unavailable. Refresh before retrying." },
      503,
    );
  }
}
