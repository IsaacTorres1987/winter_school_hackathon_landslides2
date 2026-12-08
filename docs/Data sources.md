# Data sources

Candidate real sources for the [[Plan proposal]]. Until a source is checked, the first draft uses example data from `data/example/` (see `config/sources.toml`). **None of the candidates below has been checked yet.** For each one, the domain people confirm access, licence, coverage of the demo region, and the date of the latest update before ticket 03–07 starts.

| Layer | Example file today | Candidate real source | What to check |
| --- | --- | --- | --- |
| Landslide susceptibility (static) | `zones.csv` (column `susceptibility`, classes 1–5) | ELSUS v2, the European Landslide Susceptibility Map (JRC / ESDAC), or a national map | Resolution, licence, download form |
| Past landslides | `landslides.csv` | Italy: IFFI inventory (ISPRA); global: NASA Global Landslide Catalog | Last update (a team member found one dataset ending around 2018–2020) |
| Rainfall forecast (trigger) | `scenarios.csv` (`rain_72h_mm`) | Open-Meteo forecast API (hourly precipitation, no key; used in the template tutorial) | Rate limits, model resolution |
| Rainfall and dryness history | `scenarios.csv` (`dry_days`) | ERA5 / ERA5-Land (Copernicus) precipitation and soil moisture | Download size for the region |
| Landslide nowcast (cross-check) | none | NASA LHASA global landslide nowcast | Can it serve as a validation layer? |
| Assets: roads, bridges, buildings | `assets.csv` | OpenStreetMap (Overpass API); OSM IDs become URIs | Completeness in the region |
| Boreholes and soil | `boreholes.csv` (`soil`, `depth_to_bedrock_m`, `record_url`) | National geological survey databases (Italy ISPRA; Germany BGR / state surveys) | Access is often messy, so link by URL first (mentor advice) |
| Inspections (sensitive) | `inspections.csv` | Road operator records; stays mocked and shared under a policy | Only a mock in the hackathon |
| Measures and costs | `measures.csv` | Literature or operator cost tables | Order of magnitude is enough |
| Slope and terrain | none (folded into susceptibility) | Copernicus DEM | Only needed for a 3D view or our own slope factor |

## Decisions

- The example data is synthetic and marked as such everywhere it appears (`source = example` in every evidence record), so no demo screen can be mistaken for real data.
