# Provenance

Retrieved 2026-11-29 by `scripts/fetch.mjs` with the User-Agent `datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`, from NTSB's download directory, https://data.ntsb.gov/avdata (no key or login). Sizes and SHA-256 checksums of every file are in `archive/sources.json`.

Snapshot: `avall.zip` dated 1 November 2026 06:50 on the download page (latest accident in it: 28 October 2026) and `Pre2008.zip` dated 21 August 2023.

## Files

- `avall.zip` (97,140,358 bytes, sha256 `c1a447835b41104737f8c3fcf6b2bbaa4b6a00f506fe7668b528d3b3a2f78bbc`): `avall.mdb`, events from 2008 to the present. Not kept in this repository (too large); fetch it again or ask NTSB for the 1 November 2026 release.
- `Pre2008.zip` (154,517,908 bytes, sha256 `89e2df6d848e7ab3b42e7d7c7a03ff403303057a26ca04c95b3ea67201c3ce74`): `Pre2008.mdb`, events from 1982 to 2007. Not kept in this repository.
- `extract/events.csv`, `extract/aircraft.csv`, `extract/fatal-injuries.csv`: the columns this dataset uses, read unchanged from the `events`, `NTSB_Admin`, `narratives` (only whether a probable-cause narrative exists), `aircraft` and `injury` tables of both databases by `scripts/extract.mjs` (with the npm package `mdb-reader` 3.x). Names, addresses, registration numbers and narratives are not extracted. One event id appears in both databases; the `avall` record is kept. `source_db` says which database each event came from. `scripts/build.mjs` builds `data/` from these extracts alone.
- `pages/ntsb-avdata-download-directory.html`: the download page, with file dates and sizes, and NTSB's notice that the downloadable dataset moves to the Enterprise API platform on 5 April 2027.
- `pages/eadmspub.pdf`, `pages/eadmspub_legacy.pdf`: database schemas. The code meanings used (far_part, acft_category, ev_highest_injury, ev_type, inj_tot_f, inj_f_grnd) are in the `eADMSPUB_DataDictionary` table inside `avall.mdb`.
- `pages/MDB_Release_Notes.pdf`: NTSB's release notes (avall covers 2008 to present, updated monthly; Pre2008 covers 1982-2007).
- `pages/ntsb-website-policies.html`: the licence statement.

## Licence

NTSB website policies, https://www.ntsb.gov/about/Pages/Website-Policies.aspx, section "Reproduction of Materials":

> Content appearing on NTSB Web pages, in reports, recommendation, and public dockets, unless otherwise noted, was prepared by employees of the United States Government as part of their official duties and, therefore, is not subject to copyright. By publishing its reports and recommendations and opening public dockets, the NTSB has placed the contents prepared by its staff in the public domain. This material may be freely copied and, at your discretion, credited to the NTSB with a "Courtesy: National Transportation Safety Board" notation. The Board requests that uses of its material be accurate and complete.

The database is published by NTSB, a federal agency, for bulk download on the page above; no terms on that page restrict download, redistribution or reuse. Labelled `US-PD`.

## Derived fields

- `report_status` is inferred as `final` when `rec_stat=B` or a probable-cause narrative exists, and `not_final` otherwise. The interpretation of B is our inference, not a documented code definition. Among included US accidents from avall, 23,920 records have both B and a probable-cause narrative, and one has B without such a narrative. All 1,002 included P records date from 2023 onward and lack a probable-cause narrative. These observations support, but do not establish, our interpretation.
- `fatalities_aboard` is `events.inj_tot_f`; in every US accident it equals the sum of fatal injuries in the `injury` table, whose person categories are all people aboard (crew, passengers, cabin crew, lap children). Ground deaths are `events.inj_f_grnd`.
