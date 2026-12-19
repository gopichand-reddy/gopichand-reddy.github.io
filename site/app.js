import { questions, tables } from "./data.js?v=2";
import { run } from "./sql.js?v=2";

const $ = (id) => document.getElementById(id);
const query = $("query");

// Every value is added as text, so nothing typed into the console can become markup.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function cell(value, label, max) {
  const td = el("td");
  td.dataset.label = label;
  if (typeof value === "number") {
    const bar = el("i");
    bar.style.setProperty("--share", max ? value / max : 0);
    td.className = "count";
    td.append(el("span", {}, bar, String(value)));
  } else if (value.startsWith("https://")) {
    td.append(el("a", { href: value, textContent: value.includes(".github.io") ? "Open live site" : "Read the code" }));
  } else td.append(el("div", { textContent: value }));
  return td;
}

function execute() {
  const status = $("status");
  for (const button of $("questions").children) {
    button.setAttribute("aria-pressed", String(button.dataset.sql === query.value.trim()));
  }
  try {
    const { columns, rows } = run(query.value, tables);
    const max = Math.max(0, ...rows.flat().filter((v) => typeof v === "number"));
    status.className = "";
    status.textContent = `${rows.length} ${rows.length === 1 ? "row" : "rows"}`;
    const body = rows.map((r, i) => {
      const tr = el("tr", {}, ...r.map((v, k) => cell(v, columns[k], max)));
      tr.style.setProperty("--i", i);
      return tr;
    });
    $("result").replaceChildren(el("table", {},
      el("thead", {}, el("tr", {}, ...columns.map((c) => el("th", { scope: "col", textContent: c })))),
      el("tbody", {}, ...body)));
  } catch (error) {
    status.className = "error";
    status.textContent = error.message;
    $("result").replaceChildren();
  }
}

function ask(sql) {
  $("result").classList.add("asked");
  query.value = sql;
  execute();
}

$("questions").append(...questions.map(([text, sql]) => {
  const button = el("button", { type: "button", textContent: text, onclick: () => ask(sql) });
  button.dataset.sql = sql;
  return button;
}));
$("tables").replaceChildren(...Object.keys(tables).flatMap((name, i) => [
  i ? ", " : "", el("button", { type: "button", textContent: name, onclick: () => ask(`SELECT *\nFROM ${name}`) }),
]));
$("form").addEventListener("submit", (event) => { event.preventDefault(); execute(); });
query.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) { event.preventDefault(); execute(); }
});
execute();
