// A small SQL engine for in-memory tables.
// Supports SELECT [DISTINCT], COUNT(*), AS, WHERE with AND / OR / LIKE, GROUP BY, ORDER BY, LIMIT.
// Text comparisons ignore case, so a visitor does not need to match capitals.

const TOKEN = /\s*(?:'((?:[^']|'')*)'|(\d+(?:\.\d+)?)|(<>|!=|<=|>=|[=<>(),*;])|([A-Za-z_]\w*))/y;

function tokenize(text) {
  const source = text.replace(/--[^\n]*/g, " ").trimEnd();
  const tokens = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < source.length) {
    const at = TOKEN.lastIndex;
    const match = TOKEN.exec(source);
    if (!match) throw new Error(`Could not read the query near "${source.slice(at).trim().slice(0, 16)}"`);
    const [, string, number, symbol, word] = match;
    if (string !== undefined) tokens.push({ type: "value", value: string.replaceAll("''", "'") });
    else if (number !== undefined) tokens.push({ type: "value", value: Number(number) });
    else if (symbol) tokens.push({ type: "symbol", value: symbol });
    else tokens.push({ type: "word", value: word });
  }
  return tokens;
}

function parse(text) {
  const tokens = tokenize(text);
  let i = 0;
  const is = (value) => tokens[i] && tokens[i].type !== "value" && tokens[i].value.toUpperCase() === value;
  const take = (value) => is(value) && Boolean(++i);
  const need = (value) => {
    if (!take(value)) throw new Error(`Expected ${value}${tokens[i] ? ` before "${tokens[i].value}"` : " at the end"}`);
  };
  const name = (what) => {
    if (tokens[i]?.type !== "word") throw new Error(`Expected a ${what}`);
    return tokens[i++].value.toLowerCase();
  };

  if (!is("SELECT")) throw new Error("This console reads data only. Start with SELECT");
  i++;
  const query = { distinct: take("DISTINCT"), columns: [], where: [], order: null, limit: Infinity };
  do {
    if (take("*")) query.columns.push({ all: true });
    else {
      const column = { name: name("column") };
      if (column.name === "count" && take("(")) {
        need("*");
        need(")");
        column.count = true;
      }
      column.label = take("AS") ? name("column name") : column.name;
      query.columns.push(column);
    }
  } while (take(","));
  need("FROM");
  query.table = name("table");
  if (take("WHERE")) {
    let group = [];
    query.where.push(group);
    do {
      const condition = { column: name("column"), negate: take("NOT") };
      const operator = tokens[i++]?.value;
      condition.operator = String(operator).toUpperCase();
      if (!["=", "<>", "!=", "<", ">", "<=", ">=", "LIKE"].includes(condition.operator)
          || (condition.negate && condition.operator !== "LIKE")) {
        throw new Error(`Expected a comparison such as = or LIKE after "${condition.column}"`);
      }
      if (tokens[i]?.type !== "value") throw new Error("Put text values in single quotes, like 'SQL'");
      condition.value = tokens[i++].value;
      group.push(condition);
      if (take("AND")) continue;
      if (!take("OR")) break;
      group = [];
      query.where.push(group);
    } while (true);
  }
  if (take("GROUP")) {
    need("BY");
    query.group = name("column");
  }
  if (take("ORDER")) {
    need("BY");
    const column = name("column");
    if (column === "count" && take("(")) { need("*"); need(")"); }
    query.order = { column, down: take("DESC") || (take("ASC"), false) };
  }
  if (take("LIMIT")) {
    if (typeof tokens[i]?.value !== "number") throw new Error("LIMIT needs a number");
    query.limit = tokens[i++].value;
  }
  take(";");
  if (tokens[i]) throw new Error(`Did not expect "${tokens[i].value}" here`);
  return query;
}

const fold = (v) => (typeof v === "string" ? v.toLowerCase() : v);
const compare = (a, b) => (fold(a) < fold(b) ? -1 : fold(a) > fold(b) ? 1 : 0);

function matches(row, { column, operator, value, negate }) {
  const cell = row[column];
  if (operator === "LIKE") {
    const pattern = String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replaceAll("%", ".*").replaceAll("_", ".");
    return new RegExp(`^${pattern}$`, "is").test(cell) !== Boolean(negate);
  }
  const c = compare(cell, typeof cell === "string" ? String(value) : value);
  return { "=": c === 0, "<>": c !== 0, "!=": c !== 0, "<": c < 0, ">": c > 0, "<=": c <= 0, ">=": c >= 0 }[operator];
}

/** Run a query. Returns { columns, rows }, or throws an Error with a message for the visitor. */
export function run(text, tables) {
  const query = parse(text);
  if (!Object.hasOwn(tables, query.table)) {
    throw new Error(`No table named "${query.table}". Try ${Object.keys(tables).join(", ")}`);
  }
  const source = tables[query.table];
  const known = Object.keys(source[0]);
  const check = (column) => {
    if (!known.includes(column)) {
      throw new Error(`${query.table} has no column "${column}". It has ${known.join(", ")}`);
    }
    return column;
  };

  const columns = query.columns.flatMap((c) =>
    c.all ? known.map((k) => ({ name: k, label: k })) : c.count ? [c] : [{ ...c, name: check(c.name) }]);
  let rows = source.filter((row) => !query.where.length
    || query.where.some((group) => group.every((c) => matches(row, { ...c, column: check(c.column) }))));

  const counting = columns.some((c) => c.count);
  if (query.group || counting) {
    if (query.group) check(query.group);
    const loose = columns.find((c) => !c.count && c.name !== query.group);
    if (loose) throw new Error(`Add GROUP BY ${loose.name} to show it beside a count`);
    const groups = new Map(query.group ? [] : [["", []]]);
    for (const row of rows) {
      const key = query.group ? row[query.group] : "";
      groups.set(key, [...(groups.get(key) ?? []), row]);
    }
    rows = [...groups].map(([key, members]) => ({ [query.group]: key, count: members.length }));
  }
  if (query.order) {
    const alias = columns.find((c) => c.label === query.order.column);
    const key = alias ? alias.name : query.order.column;
    if (!(counting && key === "count")) check(key);
    rows = [...rows].sort((a, b) => compare(a[key], b[key]) * (query.order.down ? -1 : 1));
  }
  let out = rows.map((row) => columns.map((c) => row[c.name]));
  if (query.distinct) out = [...new Map(out.map((r) => [JSON.stringify(r), r])).values()];
  return { columns: columns.map((c) => c.label), rows: out.slice(0, query.limit) };
}
