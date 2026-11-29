// Download the NTSB aviation databases and the pages that document them.
//   node scripts/fetch.mjs <cache dir>      (no dependencies; Node 18+)
//
// Source: NTSB downloadable aviation datasets, https://data.ntsb.gov/avdata
//   avall.zip    Microsoft Access database, events from 2008 to the present (updated monthly)
//   Pre2008.zip  Microsoft Access database, events from 1982 to 2007
// The zips (about 250 MB together) are saved to <cache dir>, not to the repository;
// their sizes and checksums are recorded in archive/sources.json. Then run
// scripts/extract.mjs on the unzipped .mdb files and scripts/build.mjs.
//
// This is a frozen snapshot: NTSB says the downloadable datasets move to its
// Enterprise API platform on 5 April 2027, so this script may stop working then.
// A zip already in <cache dir> is not downloaded again.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ARCHIVE = join(dirname(fileURLToPath(import.meta.url)), "..", "archive");
const CACHE = process.argv[2];
if (!CACHE) throw new Error("usage: node scripts/fetch.mjs <cache dir>");
mkdirSync(CACHE, { recursive: true });
mkdirSync(join(ARCHIVE, "pages"), { recursive: true });
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const DL = (f) => `https://data.ntsb.gov/avdata/FileDirectory/DownloadFile?fileID=${f}`;

const FILES = [
  // [url, where to save, saved file name]
  [DL("avall.zip"), CACHE, "avall.zip"],
  [DL("Pre2008.zip"), CACHE, "Pre2008.zip"],
  ["https://data.ntsb.gov/avdata", join(ARCHIVE, "pages"), "ntsb-avdata-download-directory.html"],
  [DL("eadmspub.pdf"), join(ARCHIVE, "pages"), "eadmspub.pdf"],
  [DL("eadmspub_legacy.pdf"), join(ARCHIVE, "pages"), "eadmspub_legacy.pdf"],
  [DL("MDB_Release_Notes.pdf"), join(ARCHIVE, "pages"), "MDB_Release_Notes.pdf"],
  ["https://www.ntsb.gov/about/Pages/Website-Policies.aspx", join(ARCHIVE, "pages"), "ntsb-website-policies.html"],
];

const out = { retrieved: new Date().toISOString().slice(0, 10), user_agent: UA, files: [] };
for (const [url, dir, name] of FILES) {
  const path = join(dir, name);
  let buf;
  if (dir === CACHE && existsSync(path)) buf = readFileSync(path);
  else {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    buf = Buffer.from(await res.arrayBuffer());
    writeFileSync(path, buf);
    await new Promise((r) => setTimeout(r, 1500));
  }
  const sha256 = createHash("sha256").update(buf).digest("hex");
  out.files.push({ name, url, in_repository: dir !== CACHE, bytes: buf.length, sha256 });
  console.log(`${name}  ${buf.length} bytes  sha256 ${sha256}`);
}
writeFileSync(join(ARCHIVE, "sources.json"), JSON.stringify(out, null, 2) + "\n");
