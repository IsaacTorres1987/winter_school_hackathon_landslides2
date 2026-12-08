"""Generate the synthetic example data set in data/example/.

Everything here is invented for the first draft: the pilot valley for the
asset triage (level 2), Dolomites-like, 46.22-46.37 N, 11.80-12.00 E, and the
Europe-wide screening grid (level 1, see example_europe.py). Each real source replaces one file (see
config/sources.toml and docs/Data sources.md). Run:

    python -m landslide_triage example-data
"""

from __future__ import annotations

import csv
from pathlib import Path

COLS, ROWS = 16, 12
LON0, LAT0, STEP = 11.80, 46.22, 0.0125


def cell_center(col: float, row: float) -> tuple[float, float]:
    """(lat, lon) of a point given in grid units, 0.5 = middle of the first cell."""
    return round(LAT0 + row * STEP, 5), round(LON0 + col * STEP, 5)


def axis_row(col: float) -> float:
    """The valley floor runs diagonally from south-west to north-east."""
    return 3.0 + 5.0 * col / (COLS - 1)


def susceptibility(col: int, row: int) -> tuple[int, int]:
    """(class 1-5, slope in degrees) from the distance to the valley axis."""
    d = (row + 0.5) - axis_row(col + 0.5)
    a = abs(d)
    if a < 1.0:
        cls, slope = 1, 4
    elif a < 3.0:
        cls, slope = (5 if d > 0 else 4), 32 if d > 0 else 27
    elif a < 4.5:
        cls, slope = 3, 20
    else:
        cls, slope = 2, 12
    wobble = (col * 7 + row * 13) % 9  # deterministic texture, no randomness
    if wobble == 0 and cls < 5:
        cls += 1
    elif wobble == 4 and cls > 1:
        cls -= 1
    return cls, slope + wobble


def zones() -> list[dict]:
    out = []
    for r in range(ROWS):
        for c in range(COLS):
            cls, slope = susceptibility(c, r)
            out.append({
                "zone_id": f"Z{r:02d}{c:02d}", "col": c, "row": r,
                "lat_min": round(LAT0 + r * STEP, 5), "lat_max": round(LAT0 + (r + 1) * STEP, 5),
                "lon_min": round(LON0 + c * STEP, 5), "lon_max": round(LON0 + (c + 1) * STEP, 5),
                "susceptibility": cls, "slope_deg": slope,
            })
    return out


SCENARIOS = [
    ("calm", "Calm week (light rain)"),
    ("storm", "Storm: 72 h heavy rain"),
    ("drought_storm", "Storm after a 7-week drought"),
]


def scenario_rows() -> list[dict]:
    out = []
    for sid, label in SCENARIOS:
        for r in range(ROWS):
            for c in range(COLS):
                north, east = r / (ROWS - 1), c / (COLS - 1)
                if sid == "calm":
                    rain, dry = 10 + 8 * north, 6
                elif sid == "storm":
                    rain, dry = 70 + 60 * north + 15 * east, 4
                else:  # slightly less rain than the storm, but after 48 dry days
                    rain, dry = 0.85 * (70 + 60 * north + 15 * east), 48
                out.append({"scenario_id": sid, "label": label, "zone_id": f"Z{r:02d}{c:02d}",
                            "rain_72h_mm": round(rain), "dry_days": dry})
    return out


def _asset(aid, name, kind, c1, r1, c2=None, r2=None, criticality=0.5, population=0, owner="Municipality"):
    lat, lon = cell_center(c1, r1)
    lat2, lon2 = cell_center(c2, r2) if c2 is not None else ("", "")
    return {"asset_id": aid, "name": name, "type": kind, "lat": lat, "lon": lon, "lat2": lat2, "lon2": lon2,
            "criticality": criticality, "population": population, "owner": owner, "osm_id": ""}


def assets() -> list[dict]:
    op = "Provincial road operator"
    a = []
    pts = [0.3, 4.0, 8.0, 12.0, 15.7]
    for i in range(4):  # valley connector along the foot of the north flank
        c1, c2 = pts[i], pts[i + 1]
        a.append(_asset(f"S{i+1}", f"Valley Connector, segment {i+1}", "road_segment",
                        c1, axis_row(c1) + 0.8, c2, axis_row(c2) + 0.8, 0.9, 0, op))
    hill = [(5.5, 1.6), (6.5, 2.3), (7.5, 3.0), (8.3, 3.6)]
    for i in range(3):  # hillside road climbing the steep north flank
        (c1, d1), (c2, d2) = hill[i], hill[i + 1]
        a.append(_asset(f"H{i+1}", f"Hillside Road, segment {i+1}", "road_segment",
                        c1, axis_row(c1) + d1, c2, axis_row(c2) + d2, 0.6, 0, op))
    a.append(_asset("P1", "Pass Road, segment 1", "road_segment", 9.5, axis_row(9.5) + 4.6, 12.5, axis_row(12.5) + 4.4, 0.5, 0, op))
    a.append(_asset("B1", "River Bridge", "bridge", 7.0, axis_row(7.0) + 0.2, 7.0, axis_row(7.0) - 0.4, 0.95, 0, op))
    a.append(_asset("V1", "Valley Village", "settlement", 3.0, axis_row(3.0) + 0.3, criticality=0.8, population=850))
    a.append(_asset("V2", "Hillside Hamlet", "settlement", 9.0, axis_row(9.0) + 2.1, criticality=0.6, population=120))
    a.append(_asset("V3", "Lower Hamlet", "settlement", 12.0, axis_row(12.0) - 1.8, criticality=0.5, population=60))
    a.append(_asset("V4", "Ridge Farm", "settlement", 13.0, axis_row(13.0) + 4.8, criticality=0.3, population=6))
    a.append(_asset("K1", "Primary school", "building", 3.6, axis_row(3.6) + 1.0, criticality=0.9, population=140))
    a.append(_asset("K2", "Health post", "building", 10.2, axis_row(10.2) + 0.6, criticality=0.95, population=20))
    return a


def boreholes() -> list[dict]:
    spots = [("BH-01", 2.0, 1.8, "colluvium", 6.5), ("BH-02", 6.0, 2.5, "colluvium", 9.0),
             ("BH-03", 9.0, 2.0, "clay", 4.0), ("BH-04", 12.0, 4.5, "weathered_rock", 2.5),
             ("BH-05", 11.5, -1.5, "clay", 5.0), ("BH-06", 4.0, 0.0, "weathered_rock", 12.0)]
    out = []
    for bid, c, d, soil, depth in spots:
        lat, lon = cell_center(c, axis_row(c) + d)
        out.append({"borehole_id": bid, "lat": lat, "lon": lon, "soil": soil, "depth_to_bedrock_m": depth,
                    "record_url": f"https://example.org/borehole-registry/{bid}"})
    return out


def landslides() -> list[dict]:
    events = [("LS-2009-01", 5.0, 2.0, "2009-11-02", "debris flow"), ("LS-2011-02", 8.0, 2.8, "2011-05-18", "shallow slide"),
              ("LS-2014-03", 2.5, 1.6, "2014-11-12", "shallow slide"), ("LS-2014-04", 9.5, 1.9, "2014-11-13", "debris flow"),
              ("LS-2016-05", 12.5, -1.6, "2016-10-25", "rotational slide"), ("LS-2017-06", 6.8, 2.6, "2017-08-05", "rockfall"),
              ("LS-2018-07", 10.5, 1.4, "2018-10-29", "debris flow"), ("LS-2018-08", 3.5, 1.5, "2018-10-30", "shallow slide")]
    out = []
    for eid, c, d, date, kind in events:
        lat, lon = cell_center(c, axis_row(c) + d)
        out.append({"event_id": eid, "lat": lat, "lon": lon, "date": date, "kind": kind,
                    "record_url": f"https://example.org/landslide-inventory/{eid}"})
    return out


def inspections() -> list[dict]:
    """Sensitive data owned by the road operator; shared only under a policy."""
    return [
        {"inspection_id": "INS-0412", "asset_id": "H2", "date": "2026-11-20", "cracks_observed": "true",
         "drainage_blocked": "false", "note": "Tension cracks 15 m upslope of the road edge"},
        {"inspection_id": "INS-0388", "asset_id": "S3", "date": "2026-10-02", "cracks_observed": "false",
         "drainage_blocked": "true", "note": "Culvert under the road half blocked by debris"},
        {"inspection_id": "INS-0371", "asset_id": "B1", "date": "2026-09-15", "cracks_observed": "false",
         "drainage_blocked": "false", "note": "No defects"},
    ]


def measures() -> list[dict]:
    rows = [
        ("M1", "Clear and upgrade drainage", "road_segment bridge", 40000, 0.20, "drainage"),
        ("M2", "Anchored rockfall netting", "road_segment", 220000, 0.35, "structural"),
        ("M3", "Retaining wall", "road_segment building settlement", 450000, 0.45, "structural"),
        ("M4", "Slope reforestation and bioengineering", "any", 90000, 0.15, "nature_based"),
        ("M5", "Slope sensors and early-warning link", "any", 35000, 0.08, "monitoring"),
        ("M6", "Debris-flow barrier above the settlement", "settlement building", 300000, 0.40, "structural"),
        ("M7", "Controlled blasting of the unstable slope", "any", 60000, 0.30, "excavation"),
    ]
    return [{"measure_id": m, "name": n, "applies_to": t, "cost_eur": c, "hazard_reduction": h, "category": k}
            for m, n, t, c, h, k in rows]


def write_all(folder: Path) -> list[Path]:
    from . import example_europe

    folder.mkdir(parents=True, exist_ok=True)
    grid = example_europe.cells()
    tables = {"europe_cells.csv": grid, "europe_rain.csv": example_europe.rain_rows(SCENARIOS, grid), "zones.csv": zones(), "scenarios.csv": scenario_rows(), "assets.csv": assets(),
              "boreholes.csv": boreholes(), "landslides.csv": landslides(), "inspections.csv": inspections(),
              "measures.csv": measures()}
    written = []
    for name, rows in tables.items():
        path = folder / name
        with path.open("w", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
            w.writeheader()
            w.writerows(rows)
        written.append(path)
    return written
