"""Transparent landslide triage: hazard from ground and trigger, risk from exposure.

Every number that enters a result is also recorded as an evidence item, so the
website and the knowledge graph can show where it came from. The thresholds
are placeholders until ticket 08 calibrates them from literature.
"""

from __future__ import annotations

import math
from dataclasses import dataclass, field
from datetime import date

from .sources import DataBundle

RAIN_THRESHOLD_MM = 150.0      # 72 h rain counted as a full trigger (placeholder)
DROUGHT_DAYS = 30              # dry spell after which soil cracking amplifies the trigger
DROUGHT_AMPLIFIER = 1.5
DROUGHT_MIN_RAIN_MM = 50.0     # the amplifier needs a real storm, not a drizzle
SOIL_FACTOR = {"colluvium": 1.15, "clay": 1.10, "weathered_rock": 1.00, "bedrock": 0.85}
BOREHOLE_RADIUS_KM = 2.0
HISTORY_RADIUS_KM = 1.0
HISTORY_BONUS = 0.10
CRACKS_BONUS = 0.15
DRAINAGE_BONUS = 0.05
NEIGHBOUR_WEIGHT = 0.70        # slides travel downslope: neighbouring cells count, slightly less
RED_HAZARD, RED_RISK = 0.65, 0.45
AMBER_HAZARD, AMBER_RISK = 0.45, 0.25
TODAY = date(2026, 12, 8)

CLASSES = ("RED", "AMBER", "GREEN")


@dataclass
class Evidence:
    kind: str           # zone, rainfall, borehole, landslide, inspection
    label: str
    value: str
    layer: str          # key in config/sources.toml
    record_id: str
    url: str = ""
    shared_under: str = ""   # policy id when the record came through the data space


@dataclass
class TriageResult:
    asset_id: str
    scenario_id: str
    hazard: float
    risk: float
    exposure: float
    triage_class: str
    confidence: float
    reasons: list[str] = field(default_factory=list)
    evidence: list[Evidence] = field(default_factory=list)


def km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Distance on the sphere, good enough at valley scale."""
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dphi, dlmb = p2 - p1, math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dlmb / 2) ** 2
    return 6371.0 * 2 * math.asin(math.sqrt(a))


def midpoint(asset: dict) -> tuple[float, float]:
    if asset.get("lat2", "") != "":
        return (asset["lat"] + asset["lat2"]) / 2, (asset["lon"] + asset["lon2"]) / 2
    return asset["lat"], asset["lon"]


def zone_hazard(zone: dict, scen: dict) -> float:
    """Hazard of one cell from its susceptibility and this scenario's trigger, 0-1."""
    s = 0.1 + 0.225 * (zone["susceptibility"] - 1)   # class 1 -> 0.1, class 5 -> 1.0
    rain_ratio = scen["rain_72h_mm"] / RAIN_THRESHOLD_MM
    if scen["dry_days"] >= DROUGHT_DAYS and scen["rain_72h_mm"] >= DROUGHT_MIN_RAIN_MM:
        rain_ratio *= DROUGHT_AMPLIFIER
    trigger = 0.1 + 0.9 * min(1.0, rain_ratio)
    return round(min(1.0, s * trigger), 3)


def exposure(asset: dict) -> float:
    return round(max(asset["criticality"], min(1.0, asset["population"] / 500.0)), 3)


def classify(hazard: float, risk: float) -> str:
    if hazard >= RED_HAZARD and risk >= RED_RISK:
        return "RED"
    if hazard >= AMBER_HAZARD or risk >= AMBER_RISK:
        return "AMBER"
    return "GREEN"


def _zone_at(zones_by_cell: dict, region_zones: list[dict], lat: float, lon: float) -> dict:
    for z in region_zones:
        if z["lat_min"] <= lat < z["lat_max"] and z["lon_min"] <= lon < z["lon_max"]:
            return z
    return min(region_zones, key=lambda z: km(lat, lon, (z["lat_min"] + z["lat_max"]) / 2, (z["lon_min"] + z["lon_max"]) / 2))


def zone_hazards(data: DataBundle, scenario_id: str) -> dict[str, dict]:
    scen = {r["zone_id"]: r for r in data.scenarios if r["scenario_id"] == scenario_id}
    return {z["zone_id"]: {"hazard": zone_hazard(z, scen[z["zone_id"]]), "rain_72h_mm": scen[z["zone_id"]]["rain_72h_mm"],
                           "dry_days": scen[z["zone_id"]]["dry_days"]} for z in data.zones}


def triage(data: DataBundle, scenario_id: str, use_shared_inspections: bool = True,
           hazard_reduction: dict[str, float] | None = None) -> list[TriageResult]:
    """Triage every asset for one scenario.

    use_shared_inspections: whether the road operator's inspections reach the
    triage through the data space (policy-inspections-safety).
    hazard_reduction: asset_id -> fraction, used by the what-if planner.
    """
    hazard_reduction = hazard_reduction or {}
    zh = zone_hazards(data, scenario_id)
    cells = {(z["col"], z["row"]): z for z in data.zones}
    inspections = {i["asset_id"]: i for i in data.inspections} if use_shared_inspections else {}
    latest_inventory = max((date.fromisoformat(e["date"]) for e in data.landslides), default=None)
    results = []
    for a in data.assets:
        lat, lon = midpoint(a)
        home = _zone_at(cells, data.zones, lat, lon)
        # worst of the home cell and its neighbours, neighbours weighted down
        best, best_zone = zh[home["zone_id"]]["hazard"], home
        for dc in (-1, 0, 1):
            for dr in (-1, 0, 1):
                n = cells.get((home["col"] + dc, home["row"] + dr))
                if n is not None and n is not home:
                    h = zh[n["zone_id"]]["hazard"] * NEIGHBOUR_WEIGHT
                    if h > best:
                        best, best_zone = h, n
        hazard = best
        zinfo = zh[best_zone["zone_id"]]
        reasons = [f"Susceptibility class {best_zone['susceptibility']} at zone {best_zone['zone_id']}"
                   + ("" if best_zone is home else " (upslope neighbour)")]
        ev = [Evidence("zone", f"Susceptibility zone {best_zone['zone_id']}", f"class {best_zone['susceptibility']}",
                       "zones", best_zone["zone_id"]),
              Evidence("rainfall", f"72 h rain at {best_zone['zone_id']}", f"{zinfo['rain_72h_mm']:.0f} mm, {zinfo['dry_days']:.0f} dry days before",
                       "scenarios", f"{scenario_id}/{best_zone['zone_id']}")]
        reasons.append(f"{zinfo['rain_72h_mm']:.0f} mm rain in 72 h (threshold {RAIN_THRESHOLD_MM:.0f} mm)")
        if zinfo["dry_days"] >= DROUGHT_DAYS and zinfo["rain_72h_mm"] >= DROUGHT_MIN_RAIN_MM:
            reasons.append(f"Storm after {zinfo['dry_days']:.0f} dry days: cracked soil lets water in deeper")

        confidence = 0.6
        near_bh = [(km(lat, lon, b["lat"], b["lon"]), b) for b in data.boreholes]
        near_bh = sorted((x for x in near_bh if x[0] <= BOREHOLE_RADIUS_KM), key=lambda x: x[0])
        if near_bh:
            d, b = near_bh[0]
            factor = SOIL_FACTOR.get(b["soil"], 1.0)
            hazard *= factor
            confidence += 0.15
            reasons.append(f"Borehole {b['borehole_id']} ({d:.1f} km): {b['soil'].replace('_', ' ')}, bedrock at {b['depth_to_bedrock_m']:.1f} m")
            ev.append(Evidence("borehole", f"Borehole {b['borehole_id']}", f"{b['soil']}, bedrock {b['depth_to_bedrock_m']:.1f} m",
                               "boreholes", b["borehole_id"], b["record_url"]))
        else:
            reasons.append("No borehole within 2 km: soil assumed average")

        past = sorted(((km(lat, lon, e["lat"], e["lon"]), e) for e in data.landslides), key=lambda x: x[0])
        past = [x for x in past if x[0] <= HISTORY_RADIUS_KM]
        if past:
            hazard += HISTORY_BONUS
            reasons.append(f"{len(past)} past landslide(s) within {HISTORY_RADIUS_KM:.0f} km, latest {max(e['date'] for _, e in past)}")
            for d, e in past:
                ev.append(Evidence("landslide", f"Past landslide {e['event_id']}", f"{e['kind']}, {e['date']}, {d:.1f} km away",
                                   "landslides", e["event_id"], e["record_url"]))
        if latest_inventory and (TODAY - latest_inventory).days > 3 * 365:
            confidence -= 0.05
            reasons.append(f"Landslide inventory last updated {latest_inventory.year}: history may be incomplete")

        insp = inspections.get(a["asset_id"])
        if insp:
            bonus = (CRACKS_BONUS if insp["cracks_observed"] else 0) + (DRAINAGE_BONUS if insp["drainage_blocked"] else 0)
            hazard += bonus
            age = (TODAY - date.fromisoformat(insp["date"])).days
            if age <= 60:
                confidence += 0.15
            found = [t for t, on in (("tension cracks", insp["cracks_observed"]), ("blocked drainage", insp["drainage_blocked"])) if on]
            reasons.append(f"Operator inspection {insp['date']}: " + (", ".join(found) if found else "no defects"))
            ev.append(Evidence("inspection", f"Inspection {insp['inspection_id']}", insp["note"], "inspections",
                               insp["inspection_id"], shared_under="policy-inspections-safety"))

        cut = hazard_reduction.get(a["asset_id"], 0.0)
        if cut:
            hazard *= (1 - cut)
            reasons.append(f"Planned measures reduce hazard by {cut:.0%}")
        hazard = round(min(1.0, hazard), 3)
        exp = exposure(a)
        risk = round(hazard * exp, 3)
        results.append(TriageResult(a["asset_id"], scenario_id, hazard, risk, exp, classify(hazard, risk),
                                    round(max(0.1, min(0.95, confidence)), 2), reasons, ev))
    results.sort(key=lambda r: (CLASSES.index(r.triage_class), -r.risk))
    return results
