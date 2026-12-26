Fatal air accidents in the US have fallen by three-quarters since 1982, and from 2016 to 2025 nearly nine in ten deaths aboard were in private and other general aviation flying, not airlines. Every US accident in the National Transportation Safety Board's records since 1982, with yearly counts of accidents and deaths aboard by type of flying.

## Coverage and sources

This dataset contains 83,942 accidents in NTSB’s aviation database, dated 1 January 1982 to 28 October 2026 and selected using the US location rules below. Coverage includes civil aviation, public-use and military-coded records, and one Part 437 rocket accident. Two files: one row per accident (date, state, aircraft category, the federal rules the flight operated under, highest injury, deaths, report status; no personal names), and yearly counts of accidents and deaths aboard for 1982-2025 by operation category (Part 121 air carriers, Part 135 commuter and on-demand, Part 91 general aviation, other) and highest injury. Source: NTSB's downloadable aviation database.

This is a frozen snapshot of the NTSB database dated 1 November 2026, which holds accidents up to 28 October 2026. NTSB has announced that the downloadable database moves to its Enterprise API platform on 5 April 2027.

## What stands out

In the ten years 2016-2025, US air carriers flying under Part 121 (airlines and large cargo carriers) had 6 fatal accidents, in which 75 people aboard died; 67 of them died in one accident, the collision between a regional airliner and a US Army helicopter near Washington National Airport on 29 January 2025. In the same ten years general aviation flights under Part 91 had 1,819 fatal accidents, in which 3,028 people aboard died: about 300 deaths a year.

These are counts, not rates. The dataset has no flight hours, departures or passenger numbers, and the two sectors fly very different amounts and kinds of flights, so the numbers do not say how much safer one kind of flight is than the other. Counts, not rates; 2024 and 2025 are preliminary. Under our inferred report-status rule, 58 of 1,174 accidents in 2024 (4.94%) and 383 of 1,155 in 2025 (33.16%) are assigned not_final; both years are marked preliminary.

## Data

### data/accidents-by-year.csv

One row per year (1982-2025), operation category and highest injury (880 rows; every combination is listed, with zeros).

- `year`: year of the accident.
- `operation_category`: `part_121`, `part_135`, `part_91` or `other` (see below).
- `highest_injury`: the most serious injury anyone suffered: `fatal`, `serious`, `minor`, `none` or `unknown`.
- `accidents`: number of accidents.
- `fatalities_aboard`: people aboard the aircraft who died. Deaths on the ground are not included.
- `not_final_reports`: number of accidents assigned `not_final` under this dataset’s inferred report-status rule.
- `year_status`: publisher-derived label: `preliminary` when more than 2% of a year’s accidents are assigned `not_final`; `final` otherwise. This threshold marks 2024 (58/1,174) and 2025 (383/1,155) preliminary. It is not an NTSB certification that other years are complete.

### data/accidents.csv

One row per accident, 1 January 1982 to 28 October 2026 (83,942 rows, 956 of them in 2026). Columns: `event_id` and `ntsb_number` (NTSB's identifiers; search the case number in [CAROL](https://data.ntsb.gov/carol-main-public/basic-search) to read the report), `date`, `state`, `aircraft_count`, `aircraft_category`, `far_part`, `all_far_parts`, `operation_category`, `highest_injury`, `fatalities_aboard`, `ground_fatalities`, `serious_injuries`, `report_status` (`final` or `not_final`). Full definitions are in `datapackage.json`.

### Operation categories

The category comes from the part of the Federal Aviation Regulations (14 CFR) the aircraft was operating under, as NTSB records it:

- `part_121`: air carriers under Part 121, which covers scheduled airlines and also large cargo carriers (such as UPS and Atlas Air) and some charter flights.
- `part_135`: commuter and on-demand operators under Part 135: small scheduled commuter airlines, air taxis, charters and air ambulances.
- `part_91`: general aviation under Part 91: private and business flying, flight training, and so on, operations recorded under NTSB codes `091`, `091K` or `091F`, including fractional-ownership operations.
- `other`: everything else: agricultural flights (Part 137, the largest group), external-load helicopter work (Part 133), public-use government flights, foreign air carriers (Part 129), ultralights (Part 103), Part 125, non-US registered aircraft and unknown.

NTSB's own "general aviation" statistics are broader than `part_91`: they also include some of the operations here in `other`, such as agricultural and external-load flights.

## Coverage and caveats

- **Scope.** Accidents only (NTSB event type ACC), not incidents. Accidents NTSB records as in the USA, including Puerto Rico, Guam and other territories and nearby ocean areas; 286 older records with no country but a Puerto Rico or US ocean-area code are included, and about 170 accidents with no location at all are not. Foreign accidents that NTSB helped investigate are excluded.
- **Several aircraft, one accident.** 1,105 accidents involved more than one aircraft. Each is counted once, in the first of `part_121`, `part_135`, `part_91`, `other` that any of its aircraft flew under; `all_far_parts` lists them all. The 2025 Washington collision (an airliner and an Army helicopter) is therefore a `part_121` accident, and its 67 deaths include the 3 aboard the helicopter. These totals use this dataset’s exclusive category-assignment rule and should not be treated as reproductions of NTSB’s published annual totals.
- **Who counts as killed.** US rules define a fatal injury as one that [results in death within 30 days of the accident](https://www.law.cornell.edu/cfr/text/49/830.2). Someone who dies later is not counted as a death.
- **Deaths on the ground.** `fatalities_aboard` counts people aboard only. Deaths on the ground are in `ground_fatalities`, which is not recorded for most accidents from 2000 to 2019, so it is not summed in the yearly file. 124 accidents are `fatal` with no deaths aboard: someone on the ground, or a person struck outside the aircraft (for example a ramp worker), died. The 4 November 2025 UPS crash at Louisville killed 3 people aboard and 11 on the ground.
- **Dates.** The date is NTSB's event date. Many recent records give the time in UTC, so an evening accident can carry the next day's date: the Washington collision, at 8:48 pm local time on 29 January 2025, is dated 2025-01-30.
- **Recent years change.** Classification, injury level and counts can change until a report is complete. 2024 and 2025 are marked preliminary; 2026 is partial and only in `accidents.csv`.
- **Report status.** We infer `final` when `NTSB_Admin.rec_stat` is `B` or a probable-cause narrative exists; otherwise we assign `not_final`. Interpreting `B` as completed is our inference, not a documented NTSB code definition. There are 172 pre-2008 accidents assigned `not_final`; their actual investigation status has not been verified.
- **No rates.** There are no exposure figures (flight hours, departures, passengers). Accident counts fell for decades as flying changed; a count going down is not by itself evidence that flying got safer.

## Source and licence

Source: National Transportation Safety Board, downloadable aviation datasets, https://data.ntsb.gov/avdata: `avall.zip` (events from 2008, dated 1 November 2026) and `Pre2008.zip` (events from 1982 to 2007), Microsoft Access databases, with the eADMSPUB data dictionary. Files, addresses and checksums are listed in `archive/PROVENANCE.md`. `scripts/fetch.mjs` downloads them, `scripts/extract.mjs` reads the columns used from the databases into `archive/extract/`, and `scripts/build.mjs` builds the CSVs from those extracts.

Licence: public domain, as a work of the US federal government. NTSB's website policies (https://www.ntsb.gov/about/Pages/Website-Policies.aspx) say: "Content appearing on NTSB Web pages, in reports, recommendation, and public dockets, unless otherwise noted, was prepared by employees of the United States Government as part of their official duties and, therefore, is not subject to copyright." and "This material may be freely copied and, at your discretion, credited to the NTSB with a "Courtesy: National Transportation Safety Board" notation." Please cite: National Transportation Safety Board, aviation accident database. This dataset is a reformatting of NTSB's data and is not an official NTSB product.
