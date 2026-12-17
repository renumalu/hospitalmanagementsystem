import { randomBytes, pbkdf2Sync } from "node:crypto";
import { writeFileSync } from "node:fs";
const hashes = {};
let sheet =
  "Harbour HIMS | Synthetic demo only\nKeep separate from the source repository.\n\n";
for (const role of ["Admin", "Reception", "Doctor"]) {
  const password =
      process.env.REVIEWER_DEMO_PASSWORD ||
      randomBytes(10).toString("base64url"),
    salt = randomBytes(16).toString("hex");
  hashes[role] =
    salt +
    ":" +
    pbkdf2Sync(password, salt, 100000, 32, "sha256").toString("hex");
  sheet +=
    role + "   " + role.toLowerCase() + "@harbour.test   " + password + "\n";
}
writeFileSync("db/accounts.json", JSON.stringify(hashes, null, 2));
writeFileSync("../Harbour-Reviewer-Logins.txt", sheet);
