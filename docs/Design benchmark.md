# Design benchmark: hazard and climate-risk sites

What the website learns from the public hazard, warning and climate-risk sites, and where each lesson shows up in it. Researched on 9 Dec 2026 while the website was being built (see [[Plan proposal]], item 8).

**How the sites were checked.** The warning portals were read live. The map apps marked † (Windy, Global Nature Watch, First Street, Climate Pulse, Climate Central) only returned empty page shells to the fetch tool. What this page says about them comes from earlier knowledge of those apps and was not checked live.

## Sites

| Site | Address | Why it is worth copying |
| --- | --- | --- |
| Swiss natural hazards portal | natural-hazards.ch | Numbered danger levels, each with possible impacts and what to do |
| Varsom (NVE, Norway) | varsom.no/en/flood-and-landslide-warning-service | Landslide levels by municipality and by day, with a day strip |
| GDACS | gdacs.org | Compact green, orange and red alerts; a short top menu; machine-readable feeds (RSS, KML, CAP) |
| Meteoalarm | meteoalarm.org | Europe-wide warnings with a level filter; icons appear only from zoom 6 |
| ThinkHazard! | www.thinkhazard.org | Search a place, get each hazard as a level with advice |
| NASA LHASA | gpm.nasa.gov/applications/landslides | Rain-triggered landslide nowcast that shows its method, paper and code |
| WRI Aqueduct Water Risk Atlas | aqueduct.wri.org/water-risk-atlas | Baseline and future switch, open data under CC BY |
| Copernicus EDO and GDO | drought.emergency.copernicus.eu | A legend on each map, date stepping |
| Windy † | windy.com | Map-first layout, floating layer menu, full-screen map on phones |
| Global Nature Watch † | globalnaturewatch.org/map | Layer panel; analysis of an area you pick |
| First Street † | firststreet.org | Address to a simple score, with a future view |
| Climate Central Coastal Risk † | coastal.climatecentral.org | Scenario controls for future sea level |
| Copernicus Climate Pulse † | pulse.climate.copernicus.eu | Near-real-time climate variables |

## What the website takes from them

| Pattern | Seen on | Where it is on the website |
| --- | --- | --- |
| A level is a number, a word and a colour, never colour alone | Varsom, Swiss portal, GDACS, Meteoalarm, ThinkHazard | Every level badge: **3 Act now**, **2 Inspect**, **1 Monitor**, in red, amber and green |
| Each level says what it means and what to do | Swiss portal, ThinkHazard, Varsom | *Why* and *Do now* in each asset's detail; plain messages in the Resident view; the level cards on *How it works* |
| A short top menu of named sections | GDACS | Five pages: Overview, Live map, Assets & actions, Data & sources, How it works |
| From the whole region down to the local view | Meteoalarm, GDACS | Level 1, Europe screening, drills down to level 2, the pilot valley |
| Layers chosen from a short list of named buttons | ThinkHazard, Varsom, Windy †, Global Nature Watch † | The legend's colour switch (Level, Hazard, Rain, Ground, People); Map, Terrain and Satellite; 3D |
| A legend on the map, with the definitions one click away | Copernicus EDO, Varsom, Windy † | The legend sits on the map and ends with *What the levels mean*, which opens *How it works* |
| A baseline and future switch | Aqueduct, Climate Central † | The weather presets (Calm week, Storm, After drought, Your storm) and the *Warmer climate* switch (Today, +1.5, +2, +3 °C) |
| Sources, partners and licences in plain sight | NASA LHASA, Aqueduct, GDACS, Varsom | *Data & sources*: each dataset with its publisher, date, licence and file; the credits on *How it works* |
| Method and code shown, not just the result | NASA LHASA | *How it works*: the formulas, the hazard and risk charts, the guardrail rules and the live model check |
| Data that machines can read | GDACS feeds, NASA code | The knowledge graph of each scenario as Turtle, the SPARQL queries with their results, and every input table as CSV |
| A note that the warning is not the official one | Varsom, GDACS | The *Example data* pill in the header, and the footer: not an official warning service |
| On a phone, the map fills the screen and panels slide over it | Windy † | *Simulate* and *Results* tabs over a full-screen map; the legend starts folded |
| A skip link and labelled controls | Aqueduct, Swiss portal | *Skip to content*; switches built as labelled radio groups |

## Mistakes the website avoids

- **Colour alone for a level.** Every badge also shows the number and the word.
- **A wall before the first view.** First Street asks for consent before showing anything. The website needs no sign-in and no API key.
- **The method in a separate document.** NASA's landing page does not define its levels. Here the level definitions are one click from the legend, and the planner links to how it decides.
- **Warnings only as a table.** Varsom's warning page has no map. Here the asset table and the map show the same levels.
- **A future scenario with no caveat.** The *Warmer climate* switch says it is a stress test (about 7 % more extreme rain per degree). The model settings say their values are placeholders until ticket 08 calibrates them.
- **A half-translated interface.** Meteoalarm showed raw translation keys. The website is in English only, and complete.

## Not taken yet

Ideas for after the hackathon, roughly in order of value:

1. **A day strip** showing the highest level for each of the next days (Varsom), once real forecasts are connected.
2. **An alert feed** in CAP or RSS for each new *Act now* (GDACS). This fits the Linked Data domain.
3. **Search by place** on the map (ThinkHazard, First Street). Today only the asset list has a search box.
4. **A grey "not assessed" level** for cells with no data (Varsom).
5. **Analysis of an area you draw** (Global Nature Watch).

## Our own additions

The benchmark sites have none of these:

- **The *View as* roles**: each role sees what its policy allows. Civil protection sees everything; the road operator sees its roads and bridges in detail and other places by level only; residents get plain messages and no inspection data.
- **The data-space switch**: it shows which levels change when the road operator's inspections are used under their usage policy.
- **The measure planner**: it picks measures within a budget, and the guardrail rules G1–G5 check every one.
- **The storm you drag** across Europe, which re-runs the screening as it moves.
