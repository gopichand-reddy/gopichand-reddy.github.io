import assert from "node:assert/strict";
import { test } from "node:test";
import { questions, tables } from "../site/data.js";
import { run } from "../site/sql.js";

const t = {
  people: [
    { name: "Ana", city: "Austin", age: 30 },
    { name: "Ben", city: "Boston", age: 25 },
    { name: "Cy", city: "Austin", age: 41 },
  ],
};
const rows = (sql) => run(sql, t).rows;

test("every suggested question returns results", () => {
  for (const [question, sql] of questions) assert.ok(run(sql, tables).rows.length, question);
});

test("selects, renames and limits", () => {
  assert.deepEqual(run("SELECT name AS who, age FROM people LIMIT 1;", t), { columns: ["who", "age"], rows: [["Ana", 30]] });
  assert.equal(run("select * from people", t).columns.length, 3);
});

test("filters numbers and text, ignoring case", () => {
  assert.deepEqual(rows("SELECT name FROM people WHERE age > 26 AND city = 'austin'"), [["Ana"], ["Cy"]]);
  assert.deepEqual(rows("SELECT name FROM people WHERE city <> 'Austin'"), [["Ben"]]);
  assert.deepEqual(rows("SELECT name FROM people WHERE name LIKE '%N%'"), [["Ana"], ["Ben"]]);
  assert.deepEqual(rows("SELECT name FROM people WHERE name NOT LIKE '%n%'"), [["Cy"]]);
});

test("AND binds before OR", () => {
  assert.deepEqual(rows("SELECT name FROM people WHERE name = 'Ben' OR city = 'Austin' AND age > 35"), [["Ben"], ["Cy"]]);
});

test("counts, groups and sorts", () => {
  assert.deepEqual(rows("SELECT COUNT(*) FROM people"), [[3]]);
  assert.deepEqual(rows("SELECT COUNT(*) FROM people WHERE age > 99"), [[0]]);
  assert.deepEqual(rows("SELECT city, COUNT(*) AS n FROM people GROUP BY city ORDER BY n DESC"), [["Austin", 2], ["Boston", 1]]);
  assert.deepEqual(rows("SELECT name FROM people ORDER BY age"), [["Ben"], ["Ana"], ["Cy"]]);
  assert.deepEqual(rows("SELECT DISTINCT city FROM people"), [["Austin"], ["Boston"]]);
});

test("pattern characters in LIKE are treated as text", () => {
  assert.deepEqual(rows("SELECT name FROM people WHERE name LIKE '.*'"), []);
});

test("mistakes give helpful messages", () => {
  const fails = (sql, message) => assert.throws(() => run(sql, t), { message });
  fails("DROP TABLE people", /Start with SELECT/);
  fails("SELECT name FROM pets", /No table named "pets". Try people/);
  fails("SELECT name FROM constructor", /No table named/);
  fails("SELECT salary FROM people", /no column "salary". It has name, city, age/);
  fails("SELECT name FROM people WHERE city = Austin", /single quotes/);
  fails("SELECT name people", /Expected FROM/);
  fails("SELECT name, COUNT(*) FROM people", /GROUP BY name/);
  fails("SELECT name FROM people WHERE age ~ 3", /Could not read/);
  fails("SELECT name FROM people nonsense", /Did not expect "nonsense"/);
});
