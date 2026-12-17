// Component integration test. The React bundle talks to a disposable SQLite
// database through the real handler. jsdom provides a DOM without a browser.
import { JSDOM } from "jsdom";
import { readFileSync } from "node:fs";
import { pbkdf2Sync, randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { openStore } from "../local/sqlite.mjs";
import { handle } from "../db/desk.mjs";
const db = openStore(":memory:");
const password = randomUUID(),
  hash =
    "salt:" +
    pbkdf2Sync(password, "salt", 100000, 32, "sha256").toString("hex");
const dom = new JSDOM('<div id="root"></div>', {
  url: "https://test.invalid/",
  runScripts: "outside-only",
});
const w = dom.window;
w.AbortController = AbortController;
let cookie = "";
w.HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
w.HTMLDialogElement.prototype.close = function () {
  this.open = false;
};
w.confirm = () => true;
w.scrollTo = () => {};
w.fetch = async (url, options = {}) => {
  const response = await handle(
    new Request(new URL(url, w.location.href), {
      ...options,
      headers: { ...options.headers, cookie },
    }),
    db,
    { Admin: hash, Reception: hash, Doctor: hash },
  );
  if (response.headers.has("set-cookie"))
    cookie = response.headers.get("set-cookie").split(";")[0];
  return response;
};
const find = (q) => w.document.querySelector(q);
const scope = () => find("dialog[open]") || w.document;
async function until(predicate, message) {
  for (let i = 0; i < 300; i++) {
    if (predicate()) return;
    await new Promise((r) => setTimeout(r, 10));
  }
  throw Error(message + " " + w.document.body.textContent.slice(-550));
}
const visible = (text) =>
  until(() => w.document.body.textContent.includes(text), text);
const button = (text) =>
  Array.from(scope().querySelectorAll("button")).find(
    (b) =>
      b.textContent.trim() === text || b.getAttribute("aria-label") === text,
  );
async function click(text) {
  await until(() => button(text) && !button(text).disabled, "Missing " + text);
  button(text).click();
  await new Promise((r) => setTimeout(r, 10));
}
const fill = (values) => {
  for (const [name, value] of Object.entries(values)) {
    const el = scope().querySelector('[name="' + name + '"]');
    assert.ok(el, name);
    Object.getOwnPropertyDescriptor(
      Object.getPrototypeOf(el),
      "value",
    ).set.call(el, value);
    el.dispatchEvent(new w.Event("input", { bubbles: true }));
    el.dispatchEvent(new w.Event("change", { bubbles: true }));
  }
};
const submit = async (text, expected) => {
  const form = scope().querySelector("form");
  assert.ok(
    form.checkValidity(),
    "Invalid fields: " +
      [...form.querySelectorAll(":invalid")].map((e) => e.name),
  );
  await click(text);
  await visible(expected);
};
async function signOut() {
  await click("Sign out");
  await visible("Register as a patient");
}
const person = {
  name: "Sample Avery",
  dob: "1998-02-03",
  gender: "Other",
  phone: "0000001234",
  address: "Training Lane",
  emergency: "0000004567",
  email: "avery@example.test",
  password,
};
try {
  w.eval(readFileSync("local/client.js", "utf8"));
  await click("Night view");
  assert.ok(find(".welcome.night"));
  await click("Pause animation");
  assert.ok(find(".welcome.paused"));
  await click("Play animation");
  await click("Day view");
  for (const option of w.document.querySelectorAll(".guide-options button")) {
    option.click();
    await until(
      () =>
        find("dialog[open] h2")?.textContent ===
        option.querySelector("strong").textContent,
      "Open patient guide",
    );
    await click("Close guide");
  }
  await click("Register as a patient");
  assert.ok(!w.document.body.textContent.includes("Use fictional details"));
  fill(person);
  await submit("Create account", "My care");
  await click("Book appointment");
  await click("Next date");
  await until(() => !!find('[name="time"]'), "Slot list");
  find('[name="time"]').click();
  fill({ reason: "Example visit" });
  await submit("Book appointment", "Appointment booked.");
  await click("Cancel");
  await visible("Appointment cancelled.");
  await signOut();
  await click("Staff sign in");
  for (const role of ["Reception", "Doctor", "Admin"]) {
    await click(role);
    assert.equal(
      find("[name=email]").value,
      role.toLowerCase() + "@harbour.test",
    );
  }
  fill({ password });
  await submit("Sign in", "Hospital overview");
  await click("Register patient");
  fill({
    name: "Practice Pat",
    dob: "1980-01-20",
    gender: "Male",
    phone: "0000001234",
    address: "Example",
    emergency: "Demo",
  });
  await submit("Register patient", "Patient record saved.");
  await click("Book appointment");
  await until(() => !!find('[name="time"]'), "Staff slots");
  find('[name="time"]').click();
  fill({ reason: "Training" });
  await submit("Book appointment", "Appointment booked.");
  await click("View");
  await click("Check in");
  await visible("Complete consultation");
  fill({
    symptoms: "Fictional",
    diagnosis: "Example",
    notes: "Review",
    advice: "Demo",
    rx: "Item A",
  });
  await submit("Complete consultation", "Consultation completed.");
  await click("Admit patient");
  fill({ bed: "2", reason: "Training" });
  await submit("Admit patient", "Admission recorded.");
  for (const [category, description] of [
    ["Room / bed", "Ward"],
    ["Lab", "Review"],
  ]) {
    await click("Add charge");
    fill({ category, description });
    await new Promise((r) => setTimeout(r, 15));
    await submit("Add charge", "Charge added.");
  }
  await visible("₹1,900");
  await click("Discharge");
  await visible("Discharge blocked");
  await click("Record payment");
  const previousConfirm = w.confirm;
  w.confirm = () => {
    throw Error("Unexpected browser confirmation during payment");
  };
  const receipts = () =>
    db.prepare("SELECT count(*) AS n FROM payments").first().n;
  const before = receipts();
  fill({ mode: "Cash", amount: "1000", reference: "Test-42" });
  await submit("Review payment", "Confirm receipt of this payment?");
  assert.equal(find("dialog").getAttribute("aria-label"), "Harbour");
  for (const value of ["₹1,000", "Cash", "Test-42", "₹900"])
    assert.ok(find("dialog").textContent.includes(value));
  assert.equal(receipts(), before);
  await click("Go back");
  assert.equal(find('[name="reference"]').value, "Test-42");
  assert.equal(find('[name="mode"]').value, "Cash");
  assert.equal(find('[name="amount"]').value, "1000");
  await click("Review payment");
  await click("Close");
  assert.equal(receipts(), before);
  await click("Record payment");
  fill({ mode: "Cash", amount: "1000" });
  await click("Review payment");
  await click("Confirm payment");
  await visible("Payment recorded.");
  assert.equal(receipts(), before + 1);
  await visible("₹900");
  await click("Record payment");
  fill({ mode: "UPI" });
  await submit("Review payment", "Confirm receipt of this payment?");
  assert.ok(find("dialog").textContent.includes("₹0"));
  await click("Confirm payment");
  await until(
    () => receipts() === before + 2 && !find("dialog"),
    "Second payment saved",
  );
  w.confirm = previousConfirm;
  await click("Discharge");
  await visible("Finalise discharge");
  fill({
    diagnosis: "Test",
    summary: "Training",
    advice: "Demo",
    followup: "Review",
  });
  await submit("Finalise discharge", "Patient discharged.");
  await click("Wards");
  await until(
    () => !!find('[aria-label="East · 101 / 02 · Available"]'),
    "Bed release",
  );
  await signOut();
  await click("Patient sign in");
  fill({ email: person.email, password });
  await submit("Sign in", "My care");
  await visible("Cancelled");
  assert.ok(!w.document.body.textContent.includes("Practice Pat"));
  console.log(
    "React forms passed: signup, booking, cancellation, admin workflow, two receipts, bed release, return login",
  );
} finally {
  w.close();
  db.close();
}
