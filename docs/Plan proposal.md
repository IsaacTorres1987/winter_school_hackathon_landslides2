# Plan proposal: Landslide early-warning triage

Team 1 · Element **Earth** · Domain **Linked Data & Data Spaces** · General topic **Autonomous triage for a climate-stressed built environment**

Status: proposal for the team, 8 Dec 2026 evening. It is based on the [[Team 1 brainstorm]] (see `raw/transcripts/04_Team1_Brainstorm_2026-12-08.md`), the keynotes and the template tutorial.

## 1. The idea in one paragraph

Landslide susceptibility maps exist, but they are **static**: they show where a slope *could* fail, not where it is about to fail. Climate change makes the triggers worse. Heavy rain events become more intense. Long dry spells crack the soil, so the next storm infiltrates deeper.

Our tool links the static ground data with live climate triggers and the assets people depend on: roads, bridges, settlements. It then **triages autonomously**: which assets need action now, which need an inspection, and which can be monitored.

Every recommendation is **traceable** to the data behind it, through Linked Data provenance. Every proposed measure passes **guardrail rules**. Sensitive data, such as road operators' inspection reports, is shared under **data-space usage policies** rather than copied.

## 2. Decisions taken in the brainstorm

| Decision | Choice | Why |
| --- | --- | --- |
| Hazard | Landslides, triggered by heavy rain and by drought-then-storm sequences | Clearly Earth; climate-stressed; nobody else is likely to pick it |
| Triage subject | Assets near unstable slopes: road segments, bridges, settlements and buildings | These are where the decisions are: close a road, evacuate, inspect |
| Mode | Preemptive and dynamic: forecasts and recent rain change the ranking | Existing maps are static; this is the gap |
| Output | Map with a colour legend; click a zone or asset for details, evidence and recommended action; an alert list | Agreed demo picture |
| Traceability | Every result shows which data it came from | Explicitly asked for in the brainstorm |
| What-if | Measures and a **budget slider** ("what does €1M buy?") | Mentor suggestion (Sebastian); strong pitch element |
| Guardrails | Rules that block absurd or unsafe proposals | Mentor suggestion: "throwing a bomb at the slope is not a solution" |
| Data space | Only where it is justified: sensitive inspection and building data stays at the source, under usage policies. Role-based views for authority, road operator and citizen | Team agreed not to add a data space "just to have one" |
| Workflow | One person drives the code. Domain people feed data and links. Everyone comments on a continuously updated HTML page | Proposed in the brainstorm; matches the template tutorial |
| Scope | One hazard, one demo region; other regions, other hazards and a business model go in the pitch as "next version" | Three days only |

## 3. Still open, and the default this draft assumes

| Open point | Default in the first draft | How to settle it |
| --- | --- | --- |
| Demo region | A **synthetic example valley** (Dolomites-like, 46.2–46.4 N, 11.8–12.0 E) | Pick the real region where data is best (Italy has the IFFI inventory; ELSUS covers Europe) |
| Real data sources | Example CSVs in `data/example/`, with a slot per real source in `config/sources.toml` | Domain people check the candidates in [[Data sources]] |
| Trigger thresholds | 72 h rain over 100 mm counts as a strong trigger; more than 30 dry days amplifies it (soil cracking) | Replace with thresholds from literature for the chosen region |
| 3D view on click | Not in the first draft | Add if time allows; otherwise the pitch shows a mock-up |
| Business model | Pitch slide only | Pitch person |

## 4. Architecture

1. **Sources** (`src/landslide_triage/sources.py`): one loader per source. Today each loader reads `data/example/`. Swapping in the real source means changing one loader and one line in `config/sources.toml`.
2. **Knowledge graph** (`graph.py`): every asset, zone, rainfall event, borehole, past landslide, inspection, triage result and measure becomes RDF. The vocabularies are GeoSPARQL (location), SOSA (observations), PROV-O (where each result came from), ODRL (usage policies), plus a small `lst:` vocabulary for our own terms. Boreholes are linked by URL to their source record, not copied, as Sebastian suggested for messy borehole databases.
3. **Triage** (`triage.py`): a transparent score.
   - Hazard = susceptibility × trigger (rain, dryness) × soil factor, plus a factor for past landslides nearby.
   - Risk = hazard × exposure (asset criticality, people).
   - Classes: **Red** (act now), **Amber** (inspect within 48 h), **Green** (monitor).
   - Each result carries a confidence, based on how fresh and how complete its evidence is.
4. **Guardrails** (`guardrails.py`): rules decide which measures are allowed for which asset and situation. For example: evacuation only for settlements with people and a Red status; no construction work on a slope during an active storm; blasting is never allowed near people.
5. **What-if** (`whatif.py`): given a budget, pick the allowed measures with the most risk reduction per euro.
6. **Data-space mock** (`policies.py`): an ODRL-style policy per data product. The road operator shares inspections with the authority for the purpose "safety triage" only. Each role (authority, road operator, citizen) sees a different view. Using the shared inspections visibly changes the triage, which is the argument for the data space.
7. **Dashboard** (`dashboard.py`): one self-contained HTML file.
   - The map, alerts, evidence panel, scenario switch, role switch and budget slider.
   - It needs no internet, so it works offline and as a commentable page.

## 5. Proposed tickets (input for `/scope`)

| # | Ticket | Blocked by | Done when |
| --- | --- | --- | --- |
| 01 | Walking skeleton: example data → graph → triage → HTML | none | **Done in this draft**: `python -m landslide_triage build` writes the dashboard; tests pass |
| 02 | Choose the real demo region | 01 | Region named in this page with a reason, with a bounding box in `config/sources.toml` |
| 03 | Real susceptibility layer (ELSUS or national) | 02 | Zones in the dashboard come from the real raster; source and date are shown in the evidence |
| 04 | Real landslide inventory (IFFI / NASA catalogue) | 02 | Past events within 1 km appear as evidence with a link to the record |
| 05 | Real rainfall: forecast (Open-Meteo) and recent history | 02 | Scenario "live" uses the forecast for the next 72 h; the timestamp is visible |
| 06 | Real assets: roads, bridges, buildings (OpenStreetMap) | 02 | Assets in the region load from OSM with their OSM IDs as URIs |
| 07 | Borehole links | 02 | At least five boreholes are linked by URL, and soil type changes the score |
| 08 | Calibrate thresholds from literature | 03, 05 | Thresholds and their sources are on a page in `docs/` |
| 09 | Data-space story: policies, roles, provenance log | 01 | Role switch, policy panel and the "with / without shared inspections" comparison checked by a person |
| 10 | Pitch and demo script | 09 | 5-minute script; the demo runs from a clean clone |
| 11 | Optional: 3D view of a clicked zone | 03 | Click opens a 3D terrain view |

Tickets 03–07 can run in parallel once 02 is decided, each as a sub-agent on its own branch.

## 6. Timeline

- **Tue evening (done):** the brainstorm, this plan, and the walking skeleton with example data.
- **Wed morning:**
  - Decide the region (ticket 02). Domain people check the data sources.
  - Driver runs `/scope` on this plan to confirm the tickets.
- **Wed afternoon:** tickets 03–07 in parallel, then 08 and 09.
- **Thu, until 11:00:** integrate, freeze features, rehearse.
- **Thu, until 13:00:** mentor sign-off and submission. Pitch at 14:00.

## 7. Pitch storyline (5 min)

1. **Hazard:** a storm after a drought. Which roads close, and who has to move?
2. **Gap:** susceptibility maps are static and the data is scattered.
3. **Demo:**
   - Switch the scenario and watch the triage change.
   - Click a Red asset to see the evidence and where it came from.
   - Switch roles.
   - Move the budget slider.
4. **Why Linked Data and data spaces:** provenance, links instead of copies, and policies on sensitive data.
5. **Next version:** other regions, other Earth hazards, land value and insurance, planning of new developments.

## Decisions

- Landslides chosen over subsidence, biodiversity and land reclamation. Reason: the clearest climate-triggered Earth hazard with an open European susceptibility map; subsidence was ruled out because the team preferred a hazard with a dynamic trigger and direct safety decisions.
- Data space only for sensitive data, not for open data. Reason: team discussion in the brainstorm.
