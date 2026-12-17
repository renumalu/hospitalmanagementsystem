// Fingerprints restrict this one-time upgrade to the original demo verifiers.
const previous = {
  Admin: "a1ca80127043b307a7e63a6aad20f765f34dc6e5a3516113f10c22724262599d",
  Reception: "a07469102c483c4492d2d237d57b799b59887877772a2bab48ee8bdc93dc862b",
  Doctor: "5e7a187f922a7d58bbae915dbea235833c903dc2c0d63ce06151b25fdd771222",
};

export async function upgradeReviewer(user, accounts, db, digest) {
  if (
    !user ||
    !Object.hasOwn(previous, user.role) ||
    !accounts[user.role] ||
    user.email !== user.role.toLowerCase() + "@harbour.test" ||
    user.hash === accounts[user.role] ||
    (await digest(user.hash)) !== previous[user.role]
  )
    return user;
  await db.batch([
    db
      .prepare(
        "DELETE FROM sessions WHERE user=? AND EXISTS (SELECT 1 FROM users WHERE id=? AND hash=?)",
      )
      .bind(user.id, user.id, user.hash),
    db
      .prepare("UPDATE users SET hash=? WHERE id=? AND hash=?")
      .bind(accounts[user.role], user.id, user.hash),
  ]);
  return db.prepare("SELECT * FROM users WHERE id=?").bind(user.id).first();
}
