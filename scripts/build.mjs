// Builds data/*.csv from the slim NTSB extracts in archive/extract/ (written by scripts/extract.mjs).
// No dependencies: node scripts/build.mjs
import { readFileSync, writeFileSync } from "fs";

const root = new URL("../", import.meta.url).pathname;
const FIRST_YEAR = 1982;
const LAST_COMPLETE_YEAR = 2025; // the 1 November 2026 database holds 2026 only to late October
const PRELIM_SHARE = 0.02; // a year is preliminary when more than 2% of its accidents have no final report yet

function parseCSV(text) {
  const rows = [];
  let row = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (c !== "\r") field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}
const read = (f) => parseCSV(readFileSync(root + "archive/extract/" + f, "utf8"));
const esc = (v) => { const s = v === null || v === undefined ? "" : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const write = (f, head, rows) => writeFileSync(root + "data/" + f, [head.join(","), ...rows.map((r) => head.map((h) => esc(r[h])).join(","))].join("\n") + "\n");
const assert = (cond, msg) => { if (!cond) throw new Error("check failed: " + msg); };

// Scope: accidents (not incidents) in the US. Older records with no country but a Puerto Rico
// or US ocean-area code are included; records with no location at all are not.
const US_NO_COUNTRY_STATES = new Set(["PR", "AO", "PO", "GM"]);
const events = read("events.csv").filter((e) =>
  e.ev_type === "ACC" && (e.ev_country === "USA" || (e.ev_country === "" && US_NO_COUNTRY_STATES.has(e.ev_state))));

const aircraftByEvent = new Map();
for (const a of read("aircraft.csv")) {
  if (!aircraftByEvent.has(a.ev_id)) aircraftByEvent.set(a.ev_id, []);
  aircraftByEvent.get(a.ev_id).push(a);
}
for (const list of aircraftByEvent.values()) list.sort((x, y) => +x.Aircraft_Key - +y.Aircraft_Key);

const CATEGORY_OF_PART = (p) => p === "121" ? "part_121" : p === "135" ? "part_135" : /^091/.test(p) ? "part_91" : "other";
const RANK = { part_121: 0, part_135: 1, part_91: 2, other: 3 };
const ACFT = { AIR: "airplane", HELI: "helicopter", GLI: "glider", BALL: "balloon", GYRO: "gyroplane", WSFT: "weight_shift", PPAR: "powered_parachute", ULTR: "ultralight", PLFT: "powered_lift", BLIM: "blimp", RCKT: "rocket", UNK: "unknown", "": "unknown" };
const INJ = { FATL: "fatal", SERS: "serious", MINR: "minor", NONE: "none", UNK: "unknown", "": "unknown" };

const out = [];
for (const e of events) {
  const ac = aircraftByEvent.get(e.ev_id) ?? [];
  let cat = "other", lead = ac[0];
  for (const a of ac) { const c = CATEGORY_OF_PART(a.far_part); if (RANK[c] < RANK[cat]) { cat = c; lead = a; } }
  if (!ac.length) cat = "other";
  const acftCat = (a) => { const k = a.acft_category; assert(k in ACFT, "aircraft category " + k); return ACFT[k]; };
  assert(e.ev_highest_injury in INJ, "injury code " + e.ev_highest_injury);
  out.push({
    event_id: e.ev_id,
    ntsb_number: e.ntsb_no,
    date: e.ev_date,
    year: +e.ev_date.slice(0, 4),
    state: e.ev_state,
    aircraft_count: ac.length,
    aircraft_category: lead ? acftCat(lead) : "unknown",
    far_part: lead ? (lead.far_part || "UNK") : "UNK",
    all_far_parts: [...new Set(ac.map((a) => a.far_part || "UNK"))].join(";"),
    operation_category: cat,
    highest_injury: INJ[e.ev_highest_injury],
    fatalities_aboard: +(e.inj_tot_f || 0),
    ground_fatalities: e.inj_f_grnd === "" ? "" : +e.inj_f_grnd,
    serious_injuries: +(e.inj_tot_s || 0),
    // rec_stat B: report completed (probable cause). Older (pre-2008) records keep the
    // probable cause in coded findings rather than a narrative, so rec_stat is the test.
    report_status: e.rec_stat === "B" || e.probable_cause_published === "Y" ? "final" : "not_final",
  });
}
const inRange = out.filter((r) => r.year >= FIRST_YEAR).sort((a, b) => a.date.localeCompare(b.date) || a.event_id.localeCompare(b.event_id));
assert(new Set(inRange.map((r) => r.event_id)).size === inRange.length, "event ids unique");
assert(inRange.every((r) => r.fatalities_aboard >= 0), "non-negative");
assert(inRange.every((r) => r.fatalities_aboard === 0 || r.highest_injury === "fatal"), "fatalities only on fatal accidents");

write("accidents.csv", ["event_id", "ntsb_number", "date", "state", "aircraft_count", "aircraft_category", "far_part", "all_far_parts", "operation_category", "highest_injury", "fatalities_aboard", "ground_fatalities", "serious_injuries", "report_status"], inRange);

// Year x category x highest injury
const years = [];
for (let y = FIRST_YEAR; y <= LAST_COMPLETE_YEAR; y++) years.push(y);
const complete = inRange.filter((r) => r.year <= LAST_COMPLETE_YEAR);
const yearStatus = {};
for (const y of years) {
  const ys = complete.filter((r) => r.year === y);
  const open = ys.filter((r) => r.report_status === "not_final").length;
  yearStatus[y] = { open, total: ys.length, status: open / ys.length > PRELIM_SHARE ? "preliminary" : "final" };
}
const agg = [];
for (const y of years) for (const c of ["part_121", "part_135", "part_91", "other"]) for (const i of ["fatal", "serious", "minor", "none", "unknown"]) {
  const rs = complete.filter((r) => r.year === y && r.operation_category === c && r.highest_injury === i);
  agg.push({ year: y, operation_category: c, highest_injury: i, accidents: rs.length, fatalities_aboard: rs.reduce((s, r) => s + r.fatalities_aboard, 0), not_final_reports: rs.filter((r) => r.report_status === "not_final").length, year_status: yearStatus[y].status });
}
for (const y of years) {
  const a = agg.filter((r) => r.year === y);
  assert(a.reduce((s, r) => s + r.accidents, 0) === yearStatus[y].total, "year total " + y);
  assert(a.filter((r) => r.highest_injury !== "fatal").every((r) => r.fatalities_aboard === 0), "fatalities only in fatal rows " + y);
}
write("accidents-by-year.csv", ["year", "operation_category", "highest_injury", "accidents", "fatalities_aboard", "not_final_reports", "year_status"], agg);

console.log("accidents.csv", inRange.length, "rows,", inRange[0].date, "to", inRange.at(-1).date);
console.log("accidents-by-year.csv", agg.length, "rows");
console.log("preliminary years", years.filter((y) => yearStatus[y].status === "preliminary").map((y) => `${y} (${yearStatus[y].open}/${yearStatus[y].total} not final)`).join(", "));
