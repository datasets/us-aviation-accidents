# Promotion pack: us-aviation-accidents

Link: https://datahub.io/core/us-aviation-accidents

Rules for every post: these are accident counts, not rates. Never say or imply that airlines are "X times safer" than general aviation, or that flying got safer or riskier, from these numbers alone: the dataset has no flight hours, departures or passenger numbers. Always put “Counts, not rates; 2024 and 2025 are preliminary” beside a Part 121 versus Part 91 comparison. Say "deaths aboard" (ground deaths are not in the yearly counts).

## One-liner

83,942 accidents selected by US location from NTSB’s aviation database, 1982–October 2026, in two CSVs: individual accidents and yearly counts of accidents and deaths aboard. Includes civil, public-use and military-coded records, plus one rocket accident. Public domain.

## Short post (Bluesky / X)

2016-2025 in NTSB data: US Part 121 carriers (airlines, large cargo) had 6 fatal accidents, 75 deaths aboard, 67 of them in the January 2025 Washington collision. Part 91 general aviation: 1,819 fatal accidents, 3,028 deaths aboard. Counts, not rates; 2024 and 2025 are preliminary. https://datahub.io/core/us-aviation-accidents

## Longer post (dev.to / Discord)

The NTSB publishes its aviation accident database as two Microsoft Access files. We read them into two CSVs: one row per accident selected by US location from 1982 to October 2026 (83,942 accidents; date, state, aircraft category, the federal rules the flight operated under, highest injury, deaths, report status, and no personal names), and yearly counts for 1982-2025 by operation category (Part 121 air carriers, Part 135 commuter and on-demand, Part 91 general aviation, other) and highest injury.

What stands out: in the ten years 2016-2025, Part 121 carriers had 6 fatal accidents in the US, with 75 people aboard killed; 67 of those deaths were in one accident, the collision of a regional airliner and an Army helicopter near Washington National on 29 January 2025. General aviation under Part 91 had 1,819 fatal accidents and 3,028 deaths aboard, about 300 a year. Counts, not rates; 2024 and 2025 are preliminary.

Read before using: these are counts, not rates, because the data has no flight hours or passengers; an accident with several aircraft is counted once, under the highest category involved; deaths on the ground are separate and often unrecorded; 2024 and 2025 are preliminary while investigations are open.

## Chart idea

Two small multiples, 1982-2025: fatal accidents per year for Part 121 and for Part 91, each on its own y-axis (Part 121 ranges 0 to 9, Part 91 from 570 down to 149). Shade 2024-2025 as preliminary. Subtitle: "Counts, not rates: not adjusted for hours flown or passengers carried."
