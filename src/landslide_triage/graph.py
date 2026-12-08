"""The knowledge graph: every input, policy and triage result as Linked Data.

Vocabularies: GeoSPARQL (geometry), SOSA (rain observations), PROV-O (where a
result came from), ODRL (usage policy on the inspections), DCTERMS (dataset
metadata), plus lst: for our own terms. Boreholes and past landslides are
linked to their source records by URL (rdfs:seeAlso) instead of copied.

The dashboard's evidence panel is filled by a SPARQL query over this graph
(queries/evidence.rq), so the provenance shown on screen is the graph's.
"""

from __future__ import annotations

from pathlib import Path

from rdflib import BNode, Graph, Literal, Namespace, URIRef
from rdflib.namespace import DCTERMS, PROV, RDF, RDFS, XSD

from .policies import POLICIES
from .screening import CellResult
from .sources import DataBundle
from .triage import TODAY, TriageResult

LST = Namespace("https://example.org/landslide-triage/def#")
ID = Namespace("https://example.org/landslide-triage/id/")
GEO = Namespace("http://www.opengis.net/ont/geosparql#")
SOSA = Namespace("http://www.w3.org/ns/sosa/")
ODRL = Namespace("http://www.w3.org/ns/odrl/2/")
QUERIES = Path(__file__).parent / "queries"

TYPE_CLASS = {"road_segment": LST.RoadSegment, "bridge": LST.Bridge, "settlement": LST.Settlement, "building": LST.Building}


def _wkt(g: Graph, node: URIRef, wkt: str) -> None:
    geom = URIRef(str(node) + "/geometry")
    g.add((node, GEO.hasGeometry, geom))
    g.add((geom, RDF.type, GEO.Geometry))
    g.add((geom, GEO.asWKT, Literal(wkt, datatype=GEO.wktLiteral)))


def evidence_uri(layer: str, record_id: str, scenario_id: str) -> URIRef:
    if layer == "scenarios":
        return ID[f"observation/{record_id}"]
    return ID[f"{layer}/{record_id}"]


EUROPE_LAYERS = ("europe_cells", "europe_rain")


def build_graph(data: DataBundle, scenario_id: str, results: list[TriageResult], shared: bool,
                screening: list[CellResult] | None = None) -> Graph:
    """The graph of one scenario. With `screening`, level 1 is added: every
    non-GREEN Europe cell with its result, and the pilot cell linked to the
    assets it contains (geo:sfContains), which is where level 2 starts."""
    g = Graph()
    for prefix, ns in (("lst", LST), ("id", ID), ("geo", GEO), ("sosa", SOSA), ("odrl", ODRL), ("prov", PROV), ("dct", DCTERMS)):
        g.bind(prefix, ns)

    for layer, s in data.sources.items():
        ds = ID[f"dataset/{layer}"]
        g.add((ds, RDF.type, PROV.Entity))
        g.add((ds, DCTERMS.title, Literal(s.dataset)))
        g.add((ds, DCTERMS.publisher, Literal(s.publisher)))
        g.add((ds, DCTERMS.issued, Literal(s.date, datatype=XSD.date)))
        g.add((ds, DCTERMS.license, Literal(s.licence)))
        g.add((ds, LST.status, Literal(s.status)))
        g.add((ds, LST.realCandidate, Literal(s.real_candidate)))

    for z in data.zones:
        n = ID[f"zones/{z['zone_id']}"]
        g.add((n, RDF.type, LST.HazardZone))
        g.add((n, LST.susceptibilityClass, Literal(z["susceptibility"], datatype=XSD.integer)))
        g.add((n, LST.slopeDeg, Literal(z["slope_deg"], datatype=XSD.integer)))
        g.add((n, PROV.wasDerivedFrom, ID["dataset/zones"]))
        g.add((n, RDFS.label, Literal(f"Susceptibility zone {z['zone_id']}")))
        a, b, c, d = z["lon_min"], z["lat_min"], z["lon_max"], z["lat_max"]
        _wkt(g, n, f"POLYGON(({a} {b}, {c} {b}, {c} {d}, {a} {d}, {a} {b}))")

    for r in (r for r in data.scenarios if r["scenario_id"] == scenario_id):
        n = ID[f"observation/{scenario_id}/{r['zone_id']}"]
        g.add((n, RDF.type, SOSA.Observation))
        g.add((n, SOSA.hasFeatureOfInterest, ID[f"zones/{r['zone_id']}"]))
        g.add((n, SOSA.observedProperty, LST.Rain72h))
        g.add((n, SOSA.hasSimpleResult, Literal(r["rain_72h_mm"], datatype=XSD.decimal)))
        g.add((n, LST.dryDaysBefore, Literal(r["dry_days"], datatype=XSD.decimal)))
        g.add((n, LST.scenario, Literal(scenario_id)))
        g.add((n, RDFS.label, Literal(f"72 h rain at {r['zone_id']}")))
        g.add((n, PROV.wasDerivedFrom, ID["dataset/scenarios"]))

    for a in data.assets:
        n = ID[f"assets/{a['asset_id']}"]
        g.add((n, RDF.type, TYPE_CLASS[a["type"]]))
        g.add((n, RDFS.label, Literal(a["name"])))
        g.add((n, LST.criticality, Literal(a["criticality"], datatype=XSD.decimal)))
        g.add((n, LST.population, Literal(int(a["population"]), datatype=XSD.integer)))
        g.add((n, LST.owner, Literal(a["owner"])))
        g.add((n, PROV.wasDerivedFrom, ID["dataset/assets"]))
        if a.get("lat2", "") != "":
            _wkt(g, n, f"LINESTRING({a['lon']} {a['lat']}, {a['lon2']} {a['lat2']})")
        else:
            _wkt(g, n, f"POINT({a['lon']} {a['lat']})")

    for b in data.boreholes:
        n = ID[f"boreholes/{b['borehole_id']}"]
        g.add((n, RDF.type, LST.Borehole))
        g.add((n, RDFS.label, Literal(f"Borehole {b['borehole_id']}")))
        g.add((n, LST.soilClass, Literal(b["soil"])))
        g.add((n, LST.depthToBedrockM, Literal(b["depth_to_bedrock_m"], datatype=XSD.decimal)))
        g.add((n, RDFS.seeAlso, URIRef(b["record_url"])))
        g.add((n, PROV.wasDerivedFrom, ID["dataset/boreholes"]))
        _wkt(g, n, f"POINT({b['lon']} {b['lat']})")

    for e in data.landslides:
        n = ID[f"landslides/{e['event_id']}"]
        g.add((n, RDF.type, LST.PastLandslide))
        g.add((n, RDFS.label, Literal(f"Past landslide {e['event_id']}")))
        g.add((n, DCTERMS.date, Literal(e["date"], datatype=XSD.date)))
        g.add((n, LST.kind, Literal(e["kind"])))
        g.add((n, RDFS.seeAlso, URIRef(e["record_url"])))
        g.add((n, PROV.wasDerivedFrom, ID["dataset/landslides"]))
        _wkt(g, n, f"POINT({e['lon']} {e['lat']})")

    for p in POLICIES:
        pol = ID[f"policy/{p['uid']}"]
        perm, cons, duty = BNode(), BNode(), BNode()
        g.add((pol, RDF.type, ODRL.Agreement))
        g.add((pol, ODRL.permission, perm))
        g.add((perm, ODRL.target, ID[f"dataset/{p['target']}"]))
        g.add((perm, ODRL.assigner, Literal(p["assigner"])))
        g.add((perm, ODRL.assignee, Literal(p["assignee"])))
        g.add((perm, ODRL.action, ODRL.use))
        g.add((perm, ODRL.constraint, cons))
        g.add((cons, ODRL.leftOperand, ODRL.purpose))
        g.add((cons, ODRL.operator, ODRL.eq))
        g.add((cons, ODRL.rightOperand, Literal(p["constraint"]["purpose"])))
        g.add((perm, ODRL.duty, duty))
        g.add((duty, RDFS.comment, Literal(p["duty"])))

    if shared:
        for i in data.inspections:
            n = ID[f"inspections/{i['inspection_id']}"]
            g.add((n, RDF.type, LST.Inspection))
            g.add((n, RDFS.label, Literal(f"Inspection {i['inspection_id']}")))
            g.add((n, LST.ofAsset, ID[f"assets/{i['asset_id']}"]))
            g.add((n, DCTERMS.date, Literal(i["date"], datatype=XSD.date)))
            g.add((n, LST.cracksObserved, Literal(i["cracks_observed"])))
            g.add((n, LST.drainageBlocked, Literal(i["drainage_blocked"])))
            g.add((n, LST.sharedUnder, ID["policy/policy-inspections-safety"]))
            g.add((n, PROV.wasDerivedFrom, ID["dataset/inspections"]))

    act = ID[f"activity/triage/{scenario_id}/{'shared' if shared else 'open-only'}"]
    g.add((act, RDF.type, PROV.Activity))
    g.add((act, PROV.endedAtTime, Literal(f"{TODAY.isoformat()}T20:00:00", datatype=XSD.dateTime)))
    g.add((act, LST.method, Literal("Rule-based triage v0.1 (placeholder thresholds)")))
    for layer in data.sources:
        if layer in EUROPE_LAYERS or (layer == "inspections" and not shared):
            continue
        g.add((act, PROV.used, ID[f"dataset/{layer}"]))

    for r in results:
        n = ID[f"results/{scenario_id}/{r.asset_id}"]
        g.add((n, RDF.type, LST.TriageResult))
        g.add((n, LST.forAsset, ID[f"assets/{r.asset_id}"]))
        g.add((n, LST.triageClass, Literal(r.triage_class)))
        g.add((n, LST.hazard, Literal(r.hazard, datatype=XSD.decimal)))
        g.add((n, LST.risk, Literal(r.risk, datatype=XSD.decimal)))
        g.add((n, LST.confidence, Literal(r.confidence, datatype=XSD.decimal)))
        g.add((n, PROV.wasGeneratedBy, act))
        for ev in r.evidence:
            src = evidence_uri(ev.layer, ev.record_id, scenario_id)
            q = BNode()
            g.add((n, PROV.wasDerivedFrom, src))
            g.add((n, PROV.qualifiedDerivation, q))
            g.add((q, RDF.type, PROV.Derivation))
            g.add((q, PROV.entity, src))
            g.add((q, LST.kind, Literal(ev.kind)))
            g.add((q, RDFS.comment, Literal(ev.value)))
    if screening:
        _add_screening(g, data, scenario_id, screening)
    return g


def _add_screening(g: Graph, data: DataBundle, scenario_id: str, screening: list[CellResult]) -> None:
    act = ID[f"activity/screening/{scenario_id}"]
    g.add((act, RDF.type, PROV.Activity))
    g.add((act, LST.method, Literal("Europe screening v0.1: zone hazard on mean susceptibility x log population")))
    for layer in EUROPE_LAYERS:
        g.add((act, PROV.used, ID[f"dataset/{layer}"]))
    cells = {c["cell_id"]: c for c in data.europe_cells}
    for r in screening:
        if r.triage_class == "GREEN" and not r.has_pilot:
            continue
        c = cells[r.cell_id]
        n = ID[f"cells/{r.cell_id}"]
        g.add((n, RDF.type, LST.ScreeningCell))
        g.add((n, RDFS.label, Literal(f"Cell {r.cell_id} ({c['near']})")))
        g.add((n, LST.meanSusceptibility, Literal(c["susceptibility"], datatype=XSD.decimal)))
        g.add((n, LST.population, Literal(c["population"], datatype=XSD.integer)))
        g.add((n, PROV.wasDerivedFrom, ID["dataset/europe_cells"]))
        a, b, cc, d = c["lon_min"], c["lat_min"], c["lon_max"], c["lat_max"]
        _wkt(g, n, f"POLYGON(({a} {b}, {cc} {b}, {cc} {d}, {a} {d}, {a} {b}))")
        res = ID[f"screening/{scenario_id}/{r.cell_id}"]
        g.add((res, RDF.type, LST.ScreeningResult))
        g.add((res, LST.forCell, n))
        g.add((res, LST.triageClass, Literal(r.triage_class)))
        g.add((res, LST.hazard, Literal(r.hazard, datatype=XSD.decimal)))
        g.add((res, LST.risk, Literal(r.risk, datatype=XSD.decimal)))
        g.add((res, LST.rain72hMm, Literal(r.rain_72h_mm, datatype=XSD.decimal)))
        g.add((res, PROV.wasGeneratedBy, act))
        if r.has_pilot:
            g.add((n, LST.hasPilot, Literal(data.pilot["name"])))
            for asset in data.assets:
                g.add((n, GEO.sfContains, ID[f"assets/{asset['asset_id']}"]))


def run_query(g: Graph, name: str, **bindings) -> list[dict]:
    text = (QUERIES / f"{name}.rq").read_text(encoding="utf-8")
    init = {k: (v if isinstance(v, (URIRef, Literal)) else Literal(v)) for k, v in bindings.items()}
    rows = g.query(text, initBindings=init)
    return [{str(k): (str(v) if v is not None else "") for k, v in row.asdict().items()} for row in rows]


def evidence_by_asset(g: Graph) -> dict[str, list[dict]]:
    out: dict[str, list[dict]] = {}
    for row in run_query(g, "evidence"):
        aid = row["asset"].rsplit("/", 1)[-1]
        out.setdefault(aid, []).append(row)
    return out
