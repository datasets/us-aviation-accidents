// Reads the two NTSB Access databases (avall.mdb, 2008-present; Pre2008.mdb, 1982-2007)
// and writes slim extracts of the columns this dataset uses to archive/extract/.
// No personal names, addresses or narratives are extracted.
// Usage: npm install --no-save mdb-reader@3 && node --max-old-space-size=14000 scripts/extract.mjs <dir with avall.mdb and Pre2008.mdb>
import MDBReader from "mdb-reader";
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { join } from "path";

const dir = process.argv[2];
const out = process.argv[3] ?? new URL("../archive/extract/", import.meta.url).pathname;
mkdirSync(out, { recursive: true });

const EV = ["ev_id", "ntsb_no", "ev_type", "ev_date", "ev_year", "ev_state", "ev_country", "ev_highest_injury",
  "inj_tot_f", "inj_tot_s", "inj_tot_m", "inj_tot_n", "inj_f_grnd", "invest_agy"];
const AC = ["ev_id", "Aircraft_Key", "far_part", "acft_category", "oper_sched", "unmanned", "damage"];
const esc = (v) => {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  const s = String(v).trim();
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const events = [], aircraft = [], injuries = [];
const seen = new Set();
for (const [file, db] of [["avall.mdb", "avall"], ["Pre2008.mdb", "pre2008"]]) {
  const r = new MDBReader(readFileSync(join(dir, file)));
  const adm = new Map(r.getTable("NTSB_Admin").getData({ columns: ["ev_id", "rec_stat"] }).map((a) => [a.ev_id, a.rec_stat]));
  const pc = new Set(r.getTable("narratives").getData({ columns: ["ev_id", "narr_cause"] })
    .filter((n) => n.narr_cause && n.narr_cause.trim()).map((n) => n.ev_id));
  const ids = new Set();
  for (const e of r.getTable("events").getData({ columns: EV })) {
    if (seen.has(e.ev_id)) continue; // avall is read first and wins on any overlap
    ids.add(e.ev_id);
    events.push([...EV.map((k) => e[k]), adm.get(e.ev_id) ?? null, pc.has(e.ev_id) ? "Y" : "N", db]);
  }
  for (const a of r.getTable("aircraft").getData({ columns: AC })) if (ids.has(a.ev_id)) aircraft.push(AC.map((k) => a[k]));
  for (const i of r.getTable("injury").getData({ columns: ["ev_id", "Aircraft_Key", "inj_person_category", "injury_level", "inj_person_count"] }))
    if (ids.has(i.ev_id) && i.injury_level === "FATL" && i.inj_person_count) injuries.push([i.ev_id, i.Aircraft_Key, i.inj_person_category, i.inj_person_count]);
  for (const id of ids) seen.add(id);
  console.log(file, ids.size, "events");
}
const write = (name, head, rows) => writeFileSync(join(out, name), [head.join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n") + "\n");
write("events.csv", [...EV, "rec_stat", "probable_cause_published", "source_db"], events);
write("aircraft.csv", AC, aircraft);
write("fatal-injuries.csv", ["ev_id", "Aircraft_Key", "inj_person_category", "count"], injuries);
console.log("events", events.length, "aircraft", aircraft.length, "fatal injury rows", injuries.length);
