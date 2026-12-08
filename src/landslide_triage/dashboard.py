"""Build the deliverable: run every scenario, build the graph, write one HTML file.

    python -m landslide_triage build        -> build/dashboard.html and build/graph/*.ttl

The HTML is self-contained (no internet, no server), so it can be opened from
disk, shared as a commentable page, or shown on the projector.
"""

from __future__ import annotations

import json
from dataclasses import asdict
from pathlib import Path

from .example_data import SCENARIOS
from .graph import build_graph, evidence_by_asset, run_query
from .guardrails import RULES, immediate_actions
from .policies import POLICIES, ROLES, citizen_message
from .screening import screen
from .sources import ROOT, DataBundle, load_all
from .triage import zone_hazards, triage
from .whatif import BUDGET_STEPS, plan

TEMPLATE = Path(__file__).parent / "dashboard_template.html"


def scenario_payload(data: DataBundle, sid: str, shared: bool, graph_dir: Path) -> dict:
    results = triage(data, sid, use_shared_inspections=shared)
    g = build_graph(data, sid, results, shared, screening=screen(data, sid))
    graph_dir.mkdir(parents=True, exist_ok=True)
    ttl = graph_dir / f"{sid}_{'shared' if shared else 'open-only'}.ttl"
    g.serialize(ttl, format="turtle")
    evidence = evidence_by_asset(g)          # provenance shown on screen comes from SPARQL
    zh = zone_hazards(data, sid)
    assets = {a["asset_id"]: a for a in data.assets}
    storm_rain = max(v["rain_72h_mm"] for v in zh.values())   # is a storm active anywhere in the region?
    out = []
    for r in results:
        a = assets[r.asset_id]
        out.append({
            "asset_id": r.asset_id, "class": r.triage_class, "hazard": r.hazard, "risk": r.risk,
            "exposure": r.exposure, "confidence": r.confidence, "reasons": r.reasons,
            "actions": [asdict(p) for p in immediate_actions(a, r, storm_rain)],
            "evidence": evidence.get(r.asset_id, []),
            "citizen": citizen_message(a["type"], r.triage_class),
        })
    plans = {}
    for b in BUDGET_STEPS:
        p = plan(data, sid, b, shared)
        unguarded = plan(data, sid, b, shared, guardrails=False)
        d = asdict(p)
        d["unguarded_blasting"] = sum(1 for x in unguarded.picks if x["measure_id"] == "M7")
        d["unguarded_risk_after"] = unguarded.risk_after
        plans[str(b)] = d
    return {"results": out, "zones": {z: {"h": v["hazard"], "rain": v["rain_72h_mm"], "dry": v["dry_days"]} for z, v in zh.items()},
            "plans": plans, "triples": len(g), "graph_file": ttl.name,
            "hotspots": run_query(g, "europe_hotspots")}       # the level-1 list on screen comes from SPARQL too


def europe_payload(data: DataBundle, sid: str) -> list[list]:
    """Level 1, one compact row per cell in data.europe_cells order: hazard, risk, class, rain, dry days."""
    return [[r.hazard, r.risk, r.triage_class[0], r.rain_72h_mm, r.dry_days] for r in screen(data, sid)]


def build(root: Path = ROOT, out_dir: Path | None = None) -> Path:
    data = load_all(root)
    out_dir = out_dir or root / "build"
    payload = {
        "region": data.region, "pilot": data.pilot,
        "cells": [[c["cell_id"], c["lat_min"], c["lon_min"], c["susceptibility"], c["population"], c["near"]]
                  for c in data.europe_cells],
        "europe": {sid: europe_payload(data, sid) for sid, _ in SCENARIOS},
        "sources": {k: asdict(v) for k, v in data.sources.items()},
        "zones": data.zones, "assets": data.assets, "boreholes": data.boreholes, "landslides": data.landslides,
        "measures": data.measures, "policies": POLICIES, "roles": ROLES, "rules": RULES,
        "budgets": BUDGET_STEPS,
        "scenarios": [{"id": sid, "label": label} for sid, label in SCENARIOS],
        "runs": {sid: {"shared": scenario_payload(data, sid, True, out_dir / "graph"),
                       "open": scenario_payload(data, sid, False, out_dir / "graph")}
                 for sid, _ in SCENARIOS},
    }
    html = TEMPLATE.read_text(encoding="utf-8").replace("/*__DATA__*/null", json.dumps(payload, separators=(",", ":")))
    out_dir.mkdir(parents=True, exist_ok=True)
    target = out_dir / "dashboard.html"
    target.write_text(html, encoding="utf-8")
    return target
