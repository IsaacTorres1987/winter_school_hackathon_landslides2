"""Build the website: python -m landslide_triage build  ->  build/site/

The site is static: the HTML, CSS and JavaScript in web/, plus data/bundle.js
written here. The browser re-runs the same model as this pipeline
(web/js/model.js mirrors triage.py, screening.py, guardrails.py and whatif.py),
so the simulation controls work without a server. The model constants come
from the Python modules, so there is one place to change a threshold.

The bundle also carries this pipeline's own results for the preset scenarios
("reference"). The site re-computes them in the browser and shows the outcome
on the Method page (Model check); tests/test_website.py runs the same check in
Node.js, so the two implementations cannot drift apart unnoticed.
"""

from __future__ import annotations

import json
import shutil
from dataclasses import asdict
from pathlib import Path

from . import triage as T
from .example_data import SCENARIOS
from .graph import QUERIES, build_graph, run_query
from .guardrails import ACTIVE_STORM_MM, RULES
from .policies import CITIZEN_MESSAGE, POLICIES, ROLES
from .screening import FULL_EXPOSURE_PEOPLE, screen
from .sources import ROOT, DataBundle, load_all
from .whatif import BUDGET_STEPS, UNIT, plan

WEB = Path(__file__).parent / "web"
QUERY_NAMES = ("europe_hotspots", "red_assets", "evidence")


def constants() -> dict:
    """Every number the browser model needs, read from the Python modules."""
    return {
        "RAIN_THRESHOLD_MM": T.RAIN_THRESHOLD_MM, "DROUGHT_DAYS": T.DROUGHT_DAYS,
        "DROUGHT_AMPLIFIER": T.DROUGHT_AMPLIFIER, "DROUGHT_MIN_RAIN_MM": T.DROUGHT_MIN_RAIN_MM,
        "SOIL_FACTOR": T.SOIL_FACTOR, "BOREHOLE_RADIUS_KM": T.BOREHOLE_RADIUS_KM,
        "HISTORY_RADIUS_KM": T.HISTORY_RADIUS_KM, "HISTORY_BONUS": T.HISTORY_BONUS,
        "CRACKS_BONUS": T.CRACKS_BONUS, "DRAINAGE_BONUS": T.DRAINAGE_BONUS,
        "NEIGHBOUR_WEIGHT": T.NEIGHBOUR_WEIGHT, "RED_HAZARD": T.RED_HAZARD, "RED_RISK": T.RED_RISK,
        "AMBER_HAZARD": T.AMBER_HAZARD, "AMBER_RISK": T.AMBER_RISK, "TODAY": T.TODAY.isoformat(),
        "FULL_EXPOSURE_PEOPLE": FULL_EXPOSURE_PEOPLE, "ACTIVE_STORM_MM": ACTIVE_STORM_MM,
        "BUDGET_STEPS": BUDGET_STEPS, "UNIT": UNIT,
    }


def _rain_by_scenario(rows: list[dict], key: str, order: list[str]) -> dict:
    """{scenario: {"rain": [...], "dry": [...]}} aligned with `order` (cell or zone ids)."""
    out = {}
    for sid, _ in SCENARIOS:
        by_id = {r[key]: r for r in rows if r["scenario_id"] == sid}
        out[sid] = {"rain": [by_id[i]["rain_72h_mm"] for i in order], "dry": [by_id[i]["dry_days"] for i in order]}
    return out


def reference(data: DataBundle, sid: str) -> dict:
    """This pipeline's results for one preset scenario, for the browser's model check."""
    cells = screen(data, sid)
    assets = {}
    for shared in (True, False):
        assets["shared" if shared else "open"] = [
            [r.asset_id, r.triage_class, r.hazard, r.risk, r.confidence]
            for r in T.triage(data, sid, use_shared_inspections=shared)]
    plans = {}
    for budget in BUDGET_STEPS:
        for guard in (True, False):
            p = plan(data, sid, budget, guardrails=guard)
            plans[f"{budget}/{'guarded' if guard else 'unguarded'}"] = {
                "spent": p.spent, "risk_before": p.risk_before, "risk_after": p.risk_after,
                "red_after": p.red_after, "amber_after": p.amber_after,
                "picks": sorted(f"{x['asset_id']}:{x['measure_id']}" for x in p.picks)}
    return {"cell_classes": "".join(r.triage_class[0] for r in cells),
            "cell_hazard": [r.hazard for r in cells], "assets": assets, "plans": plans}


def linked_data(data: DataBundle, sid: str, graph_dir: Path) -> dict:
    """Write this scenario's graphs as Turtle and run the SPARQL queries the site shows."""
    out = {"triples": {}}
    for shared in (True, False):
        name = f"{sid}_{'shared' if shared else 'open-only'}.ttl"
        g = build_graph(data, sid, T.triage(data, sid, use_shared_inspections=shared), shared,
                        screening=screen(data, sid))
        g.serialize(graph_dir / name, format="turtle")
        out["triples"]["shared" if shared else "open"] = len(g)
        if shared:
            for q in QUERY_NAMES:
                out[q] = run_query(g, q)
    return out


def payload(data: DataBundle, graph_dir: Path) -> dict:
    cell_ids = [c["cell_id"] for c in data.europe_cells]
    zone_ids = [z["zone_id"] for z in data.zones]
    return {
        "meta": {"today": T.TODAY.isoformat(), "example": all(s.is_example for s in data.sources.values())},
        "constants": constants(),
        "region": data.region, "pilot": data.pilot,
        "scenarios": [{"id": sid, "label": label} for sid, label in SCENARIOS],
        "cells": {"id": cell_ids, "lat": [c["lat_min"] for c in data.europe_cells],
                  "lon": [c["lon_min"] for c in data.europe_cells],
                  "susc": [c["susceptibility"] for c in data.europe_cells],
                  "pop": [c["population"] for c in data.europe_cells],
                  "near": [c["near"] for c in data.europe_cells]},
        "cellRain": _rain_by_scenario(data.europe_rain, "cell_id", cell_ids),
        "zones": data.zones, "zoneRain": _rain_by_scenario(data.scenarios, "zone_id", zone_ids),
        "assets": data.assets, "boreholes": data.boreholes, "landslides": data.landslides,
        "inspections": data.inspections, "measures": data.measures,
        "policies": POLICIES, "roles": ROLES, "rules": RULES,
        "citizen": [[t, c, msg] for (t, c), msg in CITIZEN_MESSAGE.items()],
        "sources": {k: asdict(v) for k, v in data.sources.items()},
        "queries": {q: (QUERIES / f"{q}.rq").read_text(encoding="utf-8") for q in QUERY_NAMES},
        "linked": {sid: linked_data(data, sid, graph_dir) for sid, _ in SCENARIOS},
        "reference": {sid: reference(data, sid) for sid, _ in SCENARIOS},
    }


def build(root: Path = ROOT, out_dir: Path | None = None) -> Path:
    """Write the site to out_dir (default build/site/) and return its index.html."""
    data = load_all(root)
    out = out_dir or root / "build" / "site"
    shutil.copytree(WEB, out, dirs_exist_ok=True)
    graph_dir = out / "graph"
    graph_dir.mkdir(parents=True, exist_ok=True)
    csv_dir = out / "data" / "csv"
    csv_dir.mkdir(parents=True, exist_ok=True)
    for info in data.sources.values():
        src = root / info.path
        if src.suffix == ".csv" and src.exists():
            shutil.copy2(src, csv_dir / src.name)
    body = json.dumps(payload(data, graph_dir), separators=(",", ":"), ensure_ascii=False)
    (out / "data" / "bundle.js").write_text(
        "/* Generated by python -m landslide_triage build. Do not edit. */\nwindow.LST_DATA = " + body + ";\n",
        encoding="utf-8")
    return out / "index.html"
