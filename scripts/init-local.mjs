import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
const config = [
  "--local",
  "--config",
  "dist/server/wrangler.json",
  "--persist-to",
  ".wrangler/state",
];
function run(...args) {
  const r = spawnSync(
    process.execPath,
    [
      "--import",
      "./scripts/sites-env.mjs",
      "./node_modules/wrangler/bin/wrangler.js",
      "d1",
      "execute",
      "DB",
      ...config,
      ...args,
    ],
    { encoding: "utf8" },
  );
  if (r.status !== 0) throw Error(r.stderr || r.stdout);
  return r.stdout;
}

const tables = JSON.parse(
  run(
    "--command",
    "SELECT name FROM sqlite_master WHERE type='table'",
    "--json",
  ),
)[0].results.map((r) => r.name);
for (const file of readdirSync("drizzle")
  .filter((x) => x.endsWith(".sql"))
  .sort()) {
  if (file.startsWith("0000_") && tables.includes("patients")) continue;
  if (file.startsWith("0001_") && tables.includes("portal")) continue;
  run("--file", "drizzle/" + file);
  console.log("Applied " + file);
}
console.log("Local database ready.");
