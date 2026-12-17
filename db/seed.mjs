export async function seed(db, accounts, today) {
  const work = [];
  const add = (sql, ...args) =>
    work.push(db.prepare("INSERT OR IGNORE INTO " + sql).bind(...args));
  [
    ["Meera Nair", "General Medicine", "Internal medicine"],
    ["Daniel Roy", "Cardiology", "Cardiology"],
    ["Kavya Rao", "Orthopaedics", "Joint care"],
    ["Arun Das", "Neurology", "Neurology"],
  ].forEach(([name, dept, special], i) =>
    add(
      "doctors VALUES(?,?,?,?,?,?)",
      i + 1,
      name,
      dept,
      special,
      "08:00",
      "18:00",
    ),
  );
  Object.entries(accounts).forEach(([role, hash], i) =>
    add(
      "users VALUES(?,?,?,?,?)",
      i + 1,
      role.toLowerCase() + "@harbour.test",
      role,
      hash,
      role === "Doctor" ? 1 : null,
    ),
  );
  for (let i = 0; i < 18; i++)
    add(
      "beds VALUES(?,?,?,?,?)",
      i + 1,
      ["East", "West", "Private"][Math.floor(i / 6)],
      String(101 + Math.floor(i / 3)),
      String(i + 1).padStart(2, "0"),
      i === 10 ? "Cleaning" : i === 16 ? "Maintenance" : "Available",
    );
  const names = [
    "Leela Kumar",
    "Vikram Sen",
    "Nisha Joseph",
    "Rahul Iyer",
    "Mary George",
    "Arav Patel",
    "Isha Reddy",
    "Dev Menon",
    "Anu Bose",
    "Rishi Pillai",
    "Diya Shah",
    "Vivek Paul",
    "Sara Ali",
    "Aditya Raj",
    "Riya Singh",
    "Jay Das",
  ];
  names.forEach((name, i) => {
    add(
      "patients VALUES(?,?,?,?,?,?,?,?)",
      i + 1,
      name,
      1972 + i * 2 + "-04-12",
      i % 2 ? "Male" : "Female",
      "00000010" + String(i).padStart(2, "0"),
      10 + i + " Sample Street, Chennai",
      "0000002000",
      today,
    );
    if (i < 10)
      add(
        "visits(id,patient,doctor,department,slot,reason,status) SELECT ?,?,id,department,?,?,? FROM doctors WHERE id=?",
        i + 1,
        i + 1,
        today +
          "T" +
          String(8 + Math.floor(i / 2)).padStart(2, "0") +
          (i % 2 ? ":30" : ":00"),
        ["Routine review", "Follow-up", "Initial assessment"][i % 3],
        [
          "Checked-in",
          "Checked-in",
          "Confirmed",
          "Booked",
          "Confirmed",
          "Booked",
          "Booked",
          "Confirmed",
          "Booked",
          "Booked",
        ][i],
        (i % 4) + 1,
      );
    if (i >= 10) {
      const k = i - 9;
      add(
        "stays(id,patient,doctor,department,bed,at,reason) SELECT ?,?,id,department,?,?,? FROM doctors WHERE id=?",
        k,
        i + 1,
        [1, 3, 4, 8, 9, 14][k - 1],
        today + "T00:00",
        "Observation",
        (k % 4) + 1,
      );
      add(
        "lines VALUES(?,?,?,?,?,?)",
        k,
        k,
        "Room / bed",
        "Ward stay",
        1,
        150000,
      );
    }
  });
  await db.batch(work);
}
