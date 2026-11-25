// Minimal, dependency-free .xlsx reader: returns every sheet as an array of rows (arrays of strings).
// Handles shared strings, inline strings, numbers and booleans. Enough for test case sheets.
"use strict";
const fs = require("fs");
const zlib = require("zlib");

function unzip(buf) {
  // Find the End Of Central Directory record.
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("Not a valid .xlsx (zip) file");
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const files = {};
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) break;
    const method = buf.readUInt16LE(p + 10);
    const csize = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString("utf8", p + 46, p + 46 + nameLen);
    const lNameLen = buf.readUInt16LE(local + 26);
    const lExtraLen = buf.readUInt16LE(local + 28);
    const start = local + 30 + lNameLen + lExtraLen;
    const data = buf.subarray(start, start + csize);
    files[name] = () => (method === 0 ? data : zlib.inflateRawSync(data));
    p += 46 + nameLen + extraLen + commentLen;
  }
  return files;
}

function decode(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (m, e) => {
    const k = e.toLowerCase();
    if (k === "amp") return "&"; if (k === "lt") return "<"; if (k === "gt") return ">";
    if (k === "quot") return '"'; if (k === "apos") return "'";
    if (k[1] === "x") return String.fromCodePoint(parseInt(k.slice(2), 16));
    return String.fromCodePoint(parseInt(k.slice(1), 10));
  });
}
function textOf(xml) {
  // Concatenate every <t>…</t> run (rich text has several).
  let out = "";
  const re = /<t(?:\s[^>]*)?>([\s\S]*?)<\/t>|<t(?:\s[^>]*)?\/>/g;
  let m;
  while ((m = re.exec(xml))) out += m[1] ? decode(m[1]) : "";
  return out;
}
function colIndex(ref) {
  const letters = /^[A-Z]+/.exec(ref)[0];
  let n = 0;
  for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

function readXlsx(file) {
  const files = unzip(fs.readFileSync(file));
  const get = (n) => (files[n] ? files[n]().toString("utf8") : null);
  const shared = [];
  const ss = get("xl/sharedStrings.xml");
  if (ss) { const re = /<si>([\s\S]*?)<\/si>/g; let m; while ((m = re.exec(ss))) shared.push(textOf(m[1])); }

  const wb = get("xl/workbook.xml") || "";
  const rels = get("xl/_rels/workbook.xml.rels") || "";
  const relMap = {};
  rels.replace(/<Relationship\b[^>]*>/g, (tag) => {
    const id = /Id="([^"]+)"/.exec(tag), t = /Target="([^"]+)"/.exec(tag);
    if (id && t) relMap[id[1]] = t[1].replace(/^\/?xl\//, "").replace(/^\//, "");
    return tag;
  });
  const sheets = [];
  wb.replace(/<sheet\b[^>]*>/g, (tag) => {
    const name = /name="([^"]+)"/.exec(tag), rid = /r:id="([^"]+)"/.exec(tag);
    if (name && rid && relMap[rid[1]]) sheets.push({ name: decode(name[1]), path: "xl/" + relMap[rid[1]] });
    return tag;
  });

  return sheets.map((s) => {
    const xml = get(s.path) || "";
    const rows = [];
    const rowRe = /<row\b[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g;
    let rm;
    while ((rm = rowRe.exec(xml))) {
      const rnum = /\br="(\d+)"/.exec(rm[0]);
      const r = rnum ? +rnum[1] - 1 : rows.length;
      const row = [];
      const cellRe = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
      let cm;
      while ((cm = cellRe.exec(rm[1] || ""))) {
        const attrs = cm[1], inner = cm[2] || "";
        const ref = /\br="([A-Z]+\d+)"/.exec(attrs);
        const idx = ref ? colIndex(ref[1]) : row.length;
        const type = (/\bt="([^"]+)"/.exec(attrs) || [])[1];
        const v = /<v>([\s\S]*?)<\/v>/.exec(inner);
        let val = "";
        if (type === "s" && v) val = shared[+v[1]] || "";
        else if (type === "inlineStr") val = textOf(inner);
        else if (type === "b" && v) val = v[1] === "1" ? "TRUE" : "FALSE";
        else if (v) val = decode(v[1]);
        row[idx] = val;
      }
      for (let i = 0; i < row.length; i++) if (row[i] == null) row[i] = "";
      rows[r] = row;
    }
    for (let i = 0; i < rows.length; i++) if (!rows[i]) rows[i] = [];
    return { name: s.name, rows };
  });
}

module.exports = { readXlsx };
