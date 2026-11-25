#!/usr/bin/env node
// Turns test cases the user hands over (.xlsx, .csv, .tsv, .txt pasted from Excel, or .json) into a suite for the
// QA Agent Runs tracker. Writes one JSON file per database document plus writes.json, a ready-made `writes` array
// for the ArtifactData "batch" action.
//
//   node agent/import-cases.js <file> --suite "Najm DA web portal" --platforms web,android,ios
//        [--sheets "Assessor,IC User"] [--out <dir>] [--keep-secrets]
//
// Passwords in a Test Data cell ("user / pass123") are masked unless --keep-secrets is given, because the tracker
// is shared with everyone who can open it.
"use strict";
const fs = require("fs");
const path = require("path");
const { readXlsx } = require("./lib/xlsx.js");

const PLATFORMS = ["web", "android", "ios"];
const GROUP_LIMIT = 200 * 1024; // keep each group document well under the 256 KiB document cap

function parseArgs(argv) {
  const a = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (t.startsWith("--")) {
      const k = t.slice(2);
      if (k === "keep-secrets") a[k] = true;
      else a[k] = argv[++i];
    } else a._.push(t);
  }
  return a;
}
function slug(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "suite";
}
function clean(s) { return String(s == null ? "" : s).replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").trim(); }
function lines(s) {
  return clean(s).split("\n").map((l) => l.replace(/^\s*(?:[•\-*]|\d+[.)])\s*/, "").trim()).filter(Boolean);
}
function maskSecrets(s) {
  // "user / pass123" or "user/pass" on its own line -> keep the username, hide the password.
  return s.split("\n").map((l) => {
    const m = /^(\s*[A-Za-z0-9._@-]{3,})\s*\/\s*(\S+)\s*$/.exec(l);
    if (m && !/^https?:/i.test(l.trim())) return m[1] + " / ••••••";
    return l.replace(/(password|pwd|pass)\s*[:=]\s*\S+/gi, "$1: ••••••");
  }).join("\n");
}

// ---------- delimited text ----------
function parseDelimited(text, delim) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += ch;
    } else if (ch === '"' && cell === "") q = true;
    else if (ch === delim) { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

// ---------- header mapping ----------
const COLS = [
  ["id", /^(test\s*case\s*(id|no\.?|#)|tc[\s_-]*(id|no\.?|#)?|case\s*id|id)$/i],
  ["stepNo", /^step\s*(#|no\.?|number)$/i],
  ["expected", /expected/i],
  ["pre", /pre-?\s*conditions?|prerequisites?/i],
  ["data", /test\s*data|^data$/i],
  ["priority", /priority|severity/i],
  ["platform", /platform/i],
  ["group", /^(module|feature|role|user\s*role|section|group|area|component|screen)s?$/i],
  ["step", /^(test\s*)?steps?(\s*(description|details))?$|^actions?$|procedure/i],
  ["scenario", /scenario|title|summary|test\s*case(\s*(name|description))?$|^description$|objective/i]
];
function mapHeader(row) {
  const map = {};
  row.forEach((h, i) => {
    const t = clean(h).replace(/\s+/g, " ");
    if (!t) return;
    for (const [key, re] of COLS) if (map[key] == null && re.test(t)) { map[key] = i; break; }
  });
  return map.id != null && (map.scenario != null || map.step != null) ? map : null;
}
function findHeader(rows) {
  for (let r = 0; r < Math.min(rows.length, 15); r++) { const m = mapHeader(rows[r] || []); if (m) return { at: r, map: m }; }
  return null;
}
function normPlatforms(s) {
  const t = String(s || "").toLowerCase(), out = [];
  if (/web|browser|portal|desktop/.test(t)) out.push("web");
  if (/android|mobile|hhd|both/.test(t)) out.push("android");
  if (/ios|iphone|ipad|mobile|both/.test(t)) out.push("ios");
  return out;
}
function splitNumbered(s) {
  // "1. Open app\n2. Tap login" -> ["Open app", "Tap login"]; plain multi-line text stays as one step.
  const t = clean(s);
  if (!t) return [];
  if (/^\s*\d+[.)]\s+/.test(t))
    return t.split(/\n\s*(?=\d+[.)]\s+)/).map((x) => x.replace(/^\s*\d+[.)]\s*/, "").trim()).filter(Boolean);
  return [t];
}

function casesFromRows(rows, sheetName, opts, warn) {
  const h = findHeader(rows);
  if (!h) return null;
  const m = h.map, get = (row, k) => (m[k] == null ? "" : clean(row[m[k]]));
  const groups = new Map();
  let cur = null;
  for (let r = h.at + 1; r < rows.length; r++) {
    const row = rows[r] || [];
    if (!row.some((c) => clean(c))) continue;
    const id = get(row, "id");
    if (id) {
      const group = get(row, "group") || sheetName;
      cur = { id, scenario: get(row, "scenario").replace(/\s+/g, " "), priority: get(row, "priority"), pre: [], data: [], steps: [], platforms: normPlatforms(get(row, "platform")) };
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(cur);
    } else if (!cur) continue;
    const pre = get(row, "pre"), data = get(row, "data");
    if (pre) cur.pre.push(...lines(pre));
    if (data) cur.data.push(...clean(opts.keepSecrets ? data : maskSecrets(data)).split("\n").map((x) => x.trim()).filter(Boolean));
    const ss = splitNumbered(get(row, "step")), es = splitNumbered(get(row, "expected"));
    if (ss.length > 1 && es.length === ss.length) ss.forEach((s, i) => cur.steps.push({ s, e: es[i] }));
    else if (ss.length) ss.forEach((s, i) => cur.steps.push({ s, e: i === ss.length - 1 ? es.join("\n") : "" }));
    else if (es.length && cur.steps.length) {
      const last = cur.steps[cur.steps.length - 1]; last.e = [last.e, es.join("\n")].filter(Boolean).join("\n");
    }
  }
  return [...groups].map(([name, cases]) => ({ name, cases }));
}

function fromJson(data) {
  // Accepts [{role|group|name, cases:[...]}] (the shape of mobile-cases.json and cases.json) or {groups:[...]}.
  const list = Array.isArray(data) ? data : (data && data.groups) || [];
  return list.map((g) => ({
    name: String(g.name || g.group || g.role || "Test cases"),
    cases: (g.cases || []).map((c) => ({
      id: String(c.id).trim(), scenario: clean(c.scenario || c.title), priority: clean(c.priority),
      pre: (c.pre || []).flatMap(lines), data: (c.data || []).map(String),
      steps: (c.steps || []).map((s) => (typeof s === "string" ? { s, e: "" } : { s: clean(s.s || s.step), e: clean(s.e || s.expected) })),
      platforms: Array.isArray(c.platforms) ? c.platforms.filter((p) => PLATFORMS.includes(p)) : [],
      source: c.source === "manual" ? "manual" : undefined
    }))
  }));
}

function main() {
  const a = parseArgs(process.argv.slice(2));
  const file = a._[0];
  if (!file || !a.suite) {
    console.error('Usage: node agent/import-cases.js <file> --suite "Suite name" --platforms web,android,ios [--sheets "A,B"] [--out dir] [--keep-secrets]');
    process.exit(2);
  }
  const platforms = String(a.platforms || "").split(",").map((s) => s.trim().toLowerCase()).filter((p) => PLATFORMS.includes(p));
  if (!platforms.length) { console.error("--platforms must list one or more of: web, android, ios"); process.exit(2); }
  const warn = [];
  const opts = { keepSecrets: !!a["keep-secrets"] };
  const ext = path.extname(file).toLowerCase();
  let groups = [];
  const skipped = [];

  if (ext === ".json") groups = fromJson(JSON.parse(fs.readFileSync(file, "utf8")));
  else if (ext === ".xlsx" || ext === ".xlsm") {
    const want = a.sheets ? a.sheets.split(",").map((s) => s.trim().toLowerCase()) : null;
    for (const sh of readXlsx(file)) {
      if (want && !want.includes(sh.name.trim().toLowerCase())) continue;
      const g = casesFromRows(sh.rows, sh.name.trim(), opts, warn);
      if (!g) { skipped.push(sh.name.trim()); continue; }
      groups.push(...g);
    }
  } else {
    const text = fs.readFileSync(file, "utf8").replace(/^﻿/, "");
    const delim = ext === ".csv" ? "," : "\t";
    const g = casesFromRows(parseDelimited(text, delim), path.basename(file, ext), opts, warn);
    if (!g) { console.error("No header row with a test case ID column and a scenario or steps column was found."); process.exit(1); }
    groups = g;
  }

  // Merge same-named groups, drop empties, make IDs unique within the suite.
  const merged = new Map();
  for (const g of groups) { if (!g.cases.length) continue; if (!merged.has(g.name)) merged.set(g.name, []); merged.get(g.name).push(...g.cases); }
  const seen = new Set();
  for (const cases of merged.values()) for (const c of cases) {
    let id = c.id, n = 2;
    while (seen.has(id)) id = c.id + "-" + n++;
    if (id !== c.id) { warn.push(`Duplicate ID ${c.id} renamed to ${id}`); c.id = id; }
    seen.add(id);
    if (!c.steps.length) warn.push(`${c.id} has no steps`);
    if (!c.platforms.length) delete c.platforms;
    if (!c.data.length) delete c.data;
    if (!c.priority) delete c.priority;
    if (!c.source) delete c.source;
  }

  const sid = a.id ? slug(a.id) : slug(a.suite);
  const out = path.resolve(a.out || path.join("agent", "imports", sid));
  const docsDir = path.join(out, "docs");
  fs.mkdirSync(docsDir, { recursive: true });
  for (const f of fs.readdirSync(docsDir)) fs.unlinkSync(path.join(docsDir, f));

  const writes = [];
  let order = 0, total = 0;
  const groupNames = [];
  for (const [name, cases] of merged) {
    // Split a very large group so every document stays under the size cap.
    let chunk = [], part = 1;
    const flush = () => {
      if (!chunk.length) return;
      order++;
      const gname = part > 1 ? `${name} (${part})` : name;
      const doc = { suite: sid, name: gname, order, cases: chunk };
      const docId = `${sid}~${String(order).padStart(3, "0")}`;
      const fp = path.join(docsDir, `group-${String(order).padStart(3, "0")}.json`);
      fs.writeFileSync(fp, JSON.stringify(doc));
      writes.push({ op: "set", collection: "groups", doc_id: docId, file_path: fp });
      groupNames.push(`${gname}: ${chunk.length}`);
      total += chunk.length; chunk = []; part++;
    };
    for (const c of cases) {
      chunk.push(c);
      if (Buffer.byteLength(JSON.stringify(chunk)) > GROUP_LIMIT) { const last = chunk.pop(); flush(); chunk.push(last); }
    }
    flush();
  }
  const suiteDoc = { name: String(a.suite).slice(0, 120), platforms, groups: order, cases: total, source: path.basename(file), importedAt: new Date().toISOString() };
  const sfp = path.join(docsDir, "suite.json");
  fs.writeFileSync(sfp, JSON.stringify(suiteDoc));
  writes.unshift({ op: "set", collection: "suites", doc_id: sid, file_path: sfp });
  fs.writeFileSync(path.join(out, "writes.json"), JSON.stringify(writes, null, 1));

  console.log(`Suite "${suiteDoc.name}" (id ${sid}) · ${total} test cases in ${order} groups · platforms ${platforms.join(", ")}`);
  groupNames.forEach((g) => console.log("  " + g));
  if (skipped.length) console.log("Skipped sheets with no test case header: " + skipped.join(", "));
  if (warn.length) { console.log(`${warn.length} warning(s):`); warn.slice(0, 40).forEach((w) => console.log("  - " + w)); }
  console.log(`Batch writes (${writes.length}): ${path.join(out, "writes.json")}`);
  if (writes.length > 50) console.log("More than 50 writes: send them in several batch calls of up to 50.");
}
main();
