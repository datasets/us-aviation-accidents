# Fact check: us-aviation-accidents

Claim (README "What stands out"): 2016-2025, Part 121: 6 fatal accidents, 75 people aboard died, 67 of them in the 29 January 2025 collision near Washington National (dated 2025-01-30, DCA25MA108). Part 91: 1,819 fatal accidents, 3,028 people aboard died (about 300 a year). 2025: 383 of 1,155 accidents assigned not_final. Counts, not rates; 2024 and 2025 are preliminary.

Also in README: 83,942 accidents in accidents.csv (956 in 2026), 880 rows in accidents-by-year.csv, 1,105 multi-aircraft accidents, 124 fatal accidents with no deaths aboard, 2024 58 of 1,174 not final.

Recompute (run in the dataset root):

```sh
node -e 'const fs=require("fs");const rd=f=>{const[h,...b]=fs.readFileSync(f,"utf8").trim().split("\n");const H=h.split(",");return b.map(l=>Object.fromEntries(l.split(",").map((v,i)=>[H[i],v])))};const Y=rd("data/accidents-by-year.csv"),A=rd("data/accidents.csv");const f=(c,k)=>Y.filter(r=>r.operation_category==c&&r.highest_injury=="fatal"&&r.year>=2016&&r.year<=2025).reduce((s,r)=>s+ +r[k],0);const yr=y=>{const r=Y.filter(r=>r.year==y);return r.reduce((s,x)=>s+ +x.not_final_reports,0)+"/"+r.reduce((s,x)=>s+ +x.accidents,0)};console.log({p121_fatal_accidents:f("part_121","accidents"),p121_deaths_aboard:f("part_121","fatalities_aboard"),p91_fatal_accidents:f("part_91","accidents"),p91_deaths_aboard:f("part_91","fatalities_aboard"),p121_events:A.filter(r=>r.operation_category=="part_121"&&r.highest_injury=="fatal"&&r.date>="2016"&&r.date<"2026").map(r=>r.date+" "+r.ntsb_number+" "+r.state+" "+r.fatalities_aboard+"+"+(r.ground_fatalities||"unknown")+"g "+r.all_far_parts),y2024:yr("2024"),y2025:yr("2025"),rows:A.length,rows2026:A.filter(r=>r.date>="2026").length,agg_rows:Y.length,multi:A.filter(r=>+r.aircraft_count>1).length,fatal_none_aboard:A.filter(r=>r.highest_injury=="fatal"&&r.fatalities_aboard=="0").length})'
```

Output:

```
{
  p121_fatal_accidents: 6,
  p121_deaths_aboard: 75,
  p91_fatal_accidents: 1819,
  p91_deaths_aboard: 3028,
  p121_events: [
    '2018-04-17 DCA18MA142 PA 1+unknowng 121',
    '2019-02-23 DCA19MA086 TX 3+unknowng 121',
    '2019-10-18 DCA20MA002 AK 1+unknowng 121',
    '2022-12-31 DCA23LA109 AL 0+1g 121',
    '2025-01-30 DCA25MA108 DC 67+unknowng 121;ARMF',
    '2025-11-04 DCA26MA024 KY 3+11g 121'
  ],
  y2024: '58/1174',
  y2025: '383/1155',
  rows: 83942,
  rows2026: 956,
  agg_rows: 880,
  multi: 1105,
  fatal_none_aboard: 124
}
```

Things to check against the source: NTSB CAROL pages for the six Part 121 cases (DCA18MA142 Southwest 1380, DCA19MA086 Atlas Air 3591, DCA20MA002 PenAir 3296, DCA23LA109 Montgomery ramp accident, DCA25MA108 Washington collision, DCA26MA024 UPS Louisville). The 67 deaths in DCA25MA108 include the 3 aboard the Army helicopter (all_far_parts `121;ARMF`). The 8:48 pm local time of the Washington collision is from NTSB's own case record (ev_time 0148 UTC on 2025-01-30). Licence quote: https://www.ntsb.gov/about/Pages/Website-Policies.aspx, "Reproduction of Materials" (archived in `archive/pages/ntsb-website-policies.html`).
