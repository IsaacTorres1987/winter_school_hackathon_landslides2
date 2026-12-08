"""Level 1: Europe-wide screening on a 0.5 degree grid.

Same hazard formula as the asset triage (triage.zone_hazard), applied to the
mean susceptibility of each cell; exposure comes from the people living in it.
The result says where in Europe to look; the asset triage (level 2) then says
what to do there. Today only the pilot cell has level-2 data.
"""

from __future__ import annotations

import math
from dataclasses import dataclass

from .sources import DataBundle
from .triage import classify, zone_hazard

FULL_EXPOSURE_PEOPLE = 3_000_000    # exposure 1.0 at this many people in a cell (log scale below it)


@dataclass
class CellResult:
    cell_id: str
    scenario_id: str
    hazard: float
    exposure: float
    risk: float
    triage_class: str
    rain_72h_mm: float
    dry_days: int
    has_pilot: bool


def cell_exposure(population: float) -> float:
    if population <= 1:
        return 0.0
    return round(min(1.0, math.log10(population) / math.log10(FULL_EXPOSURE_PEOPLE)), 3)


def screen(data: DataBundle, scenario_id: str) -> list[CellResult]:
    rain = {r["cell_id"]: r for r in data.europe_rain if r["scenario_id"] == scenario_id}
    pilot = data.region.get("pilot_cell", "")
    out = []
    for c in data.europe_cells:
        sc = rain[c["cell_id"]]
        h = zone_hazard(c, sc)
        e = cell_exposure(c["population"])
        r = round(h * e, 3)
        out.append(CellResult(c["cell_id"], scenario_id, h, e, r, classify(h, r), sc["rain_72h_mm"],
                              int(sc["dry_days"]), c["cell_id"] == pilot))
    return out


def hotspots(results: list[CellResult], n: int = 25) -> list[CellResult]:
    """Cells to look at first: RED before AMBER, then by risk."""
    order = {"RED": 0, "AMBER": 1, "GREEN": 2}
    hot = [r for r in results if r.triage_class != "GREEN"]
    return sorted(hot, key=lambda r: (order[r.triage_class], -r.risk))[:n]
