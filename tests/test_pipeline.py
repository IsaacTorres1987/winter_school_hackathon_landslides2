"""Tests for the first deliverable draft, on the example data in data/example/.

Run from the repository root:  python -m pytest
"""
from collections import Counter

import pytest

from landslide_triage.dashboard import build
from landslide_triage.graph import build_graph, evidence_by_asset, run_query
from landslide_triage.guardrails import immediate_actions, measure_allowed
from landslide_triage.sources import load_all
from landslide_triage.triage import triage
from landslide_triage.whatif import plan


@pytest.fixture(scope="module")
def data():
    return load_all()


def classes(results):
    return {r.asset_id: r.triage_class for r in results}


def counts(results):
    return Counter(r.triage_class for r in results)


# --- sources -----------------------------------------------------------------

def test_every_layer_is_loaded_and_marked_as_example(data):
    assert data.zones and data.assets and data.measures
    for layer, info in data.sources.items():
        assert info.status == "example", layer


# --- triage ------------------------------------------------------------------

def test_calm_week_has_no_red(data):
    assert counts(triage(data, "calm"))["RED"] == 0


def test_storm_raises_classes_and_drought_makes_it_worse(data):
    calm, storm, drought = (counts(triage(data, s))["RED"] for s in ("calm", "storm", "drought_storm"))
    assert calm < storm < drought


def test_shared_inspections_change_the_triage(data):
    """The data-space story: the operator's crack report lifts Hillside Road H2 in a calm week."""
    with_share = classes(triage(data, "calm", use_shared_inspections=True))
    without = classes(triage(data, "calm", use_shared_inspections=False))
    assert without["H2"] == "GREEN"
    assert with_share["H2"] == "AMBER"


def test_every_result_has_evidence_and_bounded_scores(data):
    for r in triage(data, "storm"):
        assert r.evidence, r.asset_id
        assert 0 <= r.hazard <= 1 and 0 <= r.risk <= 1 and 0 < r.confidence <= 1


def test_old_inventory_lowers_confidence(data):
    r = next(r for r in triage(data, "storm") if r.asset_id == "H2")
    assert r.confidence < 1
    assert any("2018" in reason for reason in r.reasons)


# --- guardrails ----------------------------------------------------------------

def _actions(data, asset_id, scenario="storm"):
    asset = next(a for a in data.assets if a["asset_id"] == asset_id)
    result = next(r for r in triage(data, scenario) if r.asset_id == asset_id)
    return {p.name: p for p in immediate_actions(asset, result, rain_72h_mm=150)}


def test_g1_no_evacuation_advice_for_a_road(data):
    p = _actions(data, "H2")["Issue evacuation advice"]
    assert not p.allowed and p.rule == "G1"


def test_g2_no_road_closure_for_a_settlement(data):
    p = _actions(data, "V2")["Close to traffic and sign a diversion"]
    assert not p.allowed and p.rule == "G2"


def test_g3_no_construction_during_the_storm(data):
    p = _actions(data, "H2")["Start construction of protection works"]
    assert not p.allowed and p.rule == "G3"


def test_g4_blocks_blasting_unless_switched_off(data):
    blasting = next(m for m in data.measures if m["category"] == "excavation")
    road = next(a for a in data.assets if a["type"] == "road_segment")
    assert measure_allowed(blasting, road).rule == "G4"
    assert measure_allowed(blasting, road, enforce=False).allowed


def test_g5_measure_must_fit_the_asset_type(data):
    netting = next(m for m in data.measures if m["measure_id"] == "M2")      # roads only
    village = next(a for a in data.assets if a["type"] == "settlement")
    assert measure_allowed(netting, village).rule == "G5"


# --- what-if -----------------------------------------------------------------

@pytest.mark.parametrize("budget", [0, 250_000, 1_000_000, 3_000_000])
def test_plan_stays_within_budget_and_never_blasts(data, budget):
    p = plan(data, "storm", budget)
    assert p.spent <= budget
    assert sum(x["cost"] for x in p.picks) == p.spent
    assert not any(x["measure_id"] == "M7" for x in p.picks)
    assert p.risk_after <= p.risk_before


def test_more_budget_never_leaves_more_risk(data):
    risks = [plan(data, "storm", b).risk_after for b in (0, 250_000, 1_000_000, 3_000_000)]
    assert risks == sorted(risks, reverse=True)


def test_unguarded_optimiser_would_blast(data):
    """The demo moment: without G4 the optimiser picks controlled blasting."""
    p = plan(data, "storm", 1_000_000, guardrails=False)
    assert any(x["measure_id"] == "M7" for x in p.picks)


# --- linked data -------------------------------------------------------------

@pytest.fixture(scope="module")
def storm_graph(data):
    return build_graph(data, "storm", triage(data, "storm"), shared=True)


def test_evidence_comes_back_through_sparql(data, storm_graph):
    ev = evidence_by_asset(storm_graph)
    assert set(ev) == {a["asset_id"] for a in data.assets}
    assert {row["kind"] for row in ev["H2"]} == {"zone", "rainfall", "borehole", "landslide", "inspection"}


def test_shared_inspection_carries_its_policy(storm_graph):
    rows = evidence_by_asset(storm_graph)["H2"]
    assert any(row.get("policy", "").endswith("policy-inspections-safety") for row in rows)


def test_open_only_graph_has_no_inspections(data):
    g = build_graph(data, "storm", triage(data, "storm", use_shared_inspections=False), shared=False)
    rows = [row for rows in evidence_by_asset(g).values() for row in rows]
    assert not any(row.get("policy") or row["kind"] == "inspection" for row in rows)


def test_red_assets_query_matches_triage(data, storm_graph):
    red = run_query(storm_graph, "red_assets")
    assert len(red) == counts(triage(data, "storm"))["RED"]


# --- deliverable -------------------------------------------------------------

def test_build_writes_dashboard_and_graphs(tmp_path):
    target = build(out_dir=tmp_path)
    html = target.read_text(encoding="utf-8")
    assert "/*__DATA__*/null" not in html
    assert "EXAMPLE DATA" in html
    assert len(list((tmp_path / "graph").glob("*.ttl"))) == 6


# --- level 1: Europe screening -----------------------------------------------

from landslide_triage.screening import hotspots, screen  # noqa: E402


def test_europe_grid_holds_the_pilot_valley(data):
    cells = {c["cell_id"]: c for c in data.europe_cells}
    pilot = cells[data.region["pilot_cell"]]
    lat_min, lon_min, lat_max, lon_max = data.pilot["bbox"]
    assert pilot["lat_min"] <= lat_min and lat_max <= pilot["lat_max"]
    assert pilot["lon_min"] <= lon_min and lon_max <= pilot["lon_max"]
    assert len(cells) > 2000


def test_calm_europe_has_no_hotspots(data):
    assert not hotspots(screen(data, "calm"))


def test_storm_puts_the_pilot_among_the_hotspots(data):
    storm = screen(data, "storm")
    hot = hotspots(storm, n=1000)
    assert any(r.has_pilot for r in hot)
    ranks = [{"RED": 0, "AMBER": 1}[r.triage_class] for r in hot]
    assert ranks == sorted(ranks)
    drought = screen(data, "drought_storm")
    assert sum(r.triage_class == "RED" for r in drought) >= sum(r.triage_class == "RED" for r in storm)


def test_hotspot_query_links_the_pilot_cell_to_its_assets(data):
    g = build_graph(data, "storm", triage(data, "storm"), shared=True, screening=screen(data, "storm"))
    rows = run_query(g, "europe_hotspots")
    assert rows[0]["class"] == "RED"
    pilot = [r for r in rows if r["cell"].endswith(data.region["pilot_cell"])]
    assert pilot and int(pilot[0]["triagedAssets"]) == len(data.assets)
