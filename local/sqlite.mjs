import { DatabaseSync } from "node:sqlite";
import { readdirSync, readFileSync } from "node:fs";
const folder = new URL("../drizzle/", import.meta.url);
// Small adapter for the subset of D1 used by the shared service.
export function openStore(path) {
  const db = new DatabaseSync(path);
  db.exec("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000");
  const version = db.prepare("PRAGMA user_version").get().user_version;
  const files = readdirSync(folder)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (let i = version; i < files.length; i++) {
    db.exec("BEGIN IMMEDIATE");
    try {
      db.exec(readFileSync(new URL(files[i], folder), "utf8"));
      db.exec("PRAGMA user_version=" + (i + 1));
      db.exec("COMMIT");
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }
  return {
    prepare(query) {
      const statement = db.prepare(query);
      let args = [];
      return {
        bind(...values) {
          args = values;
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
    batch(statements) {
      db.exec("BEGIN IMMEDIATE");
      try {
        const results = statements.map((s) => s.all());
        db.exec("COMMIT");
        return results;
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
    },
    close() {
      db.close();
    },
  };
}
