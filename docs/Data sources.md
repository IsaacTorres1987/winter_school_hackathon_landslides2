# Data sources

Candidate real sources for the [[Plan proposal]]. Until a source is checked, the first draft uses example data from `data/example/` (see `config/sources.toml`). **None of the candidates below has been checked yet.** For each one, the domain people confirm access, licence, coverage of the demo region, and the date of the latest update before ticket 03–07 starts.

The region is **Europe** (ticket 02): level 1 screens a 0.5° grid over all of Europe, level 2 triages the assets of one pilot valley. Every source below covers all of Europe unless it says otherwise.

| Layer | Example file today | Candidate real source | What to check |
| --- | --- | --- | --- |
| Europe grid: susceptibility (level 1) | `europe_cells.csv` (`susceptibility`, mean of classes 1–5 per cell) | ELSUS v2 (JRC / ESDAC), averaged per 0.5° land cell | Raster resolution and access form; time to aggregate |
| Europe grid: people (level 1) | `europe_cells.csv` (`population`) | GHSL population grid (JRC), summed per cell | Epoch and resolution to use |
| Europe grid: rain (level 1) | `europe_rain.csv` (`rain_72h_mm`, `dry_days`) | Open-Meteo forecast at each cell centre (about 3,150 points, batched); ERA5-Land for dry days | Rate limits for that many points; cache the result |
| Landslide susceptibility (static) | `zones.csv` (column `susceptibility`, classes 1–5) | ELSUS v2, the European Landslide Susceptibility Map (JRC / ESDAC), or a national map | Resolution, licence, download form |
| Past landslides | `landslides.csv` | Pilot valley in Italy: IFFI inventory (ISPRA); Europe-wide: NASA Global Landslide Catalog, or national inventories where they exist | Last update (a team member found one dataset ending around 2018–2020) |
| Rainfall forecast (trigger) | `scenarios.csv` (`rain_72h_mm`) | Open-Meteo forecast API (hourly precipitation, no key; used in the template tutorial) | Rate limits, model resolution |
| Rainfall and dryness history | `scenarios.csv` (`dry_days`) | ERA5 / ERA5-Land (Copernicus) precipitation and soil moisture | Download size for the region |
| Landslide nowcast (cross-check) | none | NASA LHASA global landslide nowcast | Can it serve as a validation layer? |
| Assets: roads, bridges, buildings | `assets.csv` | OpenStreetMap (Overpass API); OSM IDs become URIs | Completeness in the region |
| Boreholes and soil | `boreholes.csv` (`soil`, `depth_to_bedrock_m`, `record_url`) | EGDI, the European Geological Data Infrastructure (EuroGeoSurveys) borehole index, then the national survey record (Italy ISPRA; Germany BGR / state surveys) | Access is often messy, so link by URL first (mentor advice) |
| Inspections (sensitive) | `inspections.csv` | Road operator records; stays mocked and shared under a policy | Only a mock in the hackathon |
| Measures and costs | `measures.csv` | Literature or operator cost tables | Order of magnitude is enough |
| Slope and terrain | none (folded into susceptibility) | Copernicus DEM | Only needed for a 3D view or our own slope factor |

## Decisions

- The example data is synthetic and marked as such everywhere it appears (`source = example` in every evidence record), so no demo screen can be mistaken for real data.
