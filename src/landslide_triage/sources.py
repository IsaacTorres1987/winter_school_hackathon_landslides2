"""Load every data layer named in config/sources.toml.

Each loader returns plain Python records, so the rest of the pipeline does not
care where the data came from. Today every layer reads its example CSV. To use
a real source, replace the body of its loader (see the TODO in each) and set
`status = "real"` in config/sources.toml. Keep the record fields the same.
"""

from __future__ import annotations

import csv
import tomllib
from dataclasses import dataclass, field
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CONFIG = ROOT / "config" / "sources.toml"


@dataclass
class SourceInfo:
    """Where a layer came from; becomes PROV metadata and the evidence shown on screen."""
    layer: str
    status: str
    path: str
    dataset: str
    publisher: str
    date: str
    licence: str
    real_candidate: str

    @property
    def is_example(self) -> bool:
        return self.status == "example"


@dataclass
class DataBundle:
    region: dict
    sources: dict[str, SourceInfo]
    pilot: dict = field(default_factory=dict)
    europe_cells: list[dict] = field(default_factory=list)
    europe_rain: list[dict] = field(default_factory=list)
    zones: list[dict] = field(default_factory=list)
    scenarios: list[dict] = field(default_factory=list)
    assets: list[dict] = field(default_factory=list)
    boreholes: list[dict] = field(default_factory=list)
    landslides: list[dict] = field(default_factory=list)
    inspections: list[dict] = field(default_factory=list)
    measures: list[dict] = field(default_factory=list)


def read_config(path: Path = CONFIG) -> tuple[dict, dict, dict[str, SourceInfo]]:
    cfg = tomllib.loads(path.read_text(encoding="utf-8"))
    region = cfg.pop("region")
    pilot = cfg.pop("pilot")
    sources = {k: SourceInfo(layer=k, **v) for k, v in cfg.items()}
    return region, pilot, sources


def _csv(info: SourceInfo, root: Path) -> list[dict]:
    with (root / info.path).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def _num(rows: list[dict], *names: str, kind=float) -> list[dict]:
    for r in rows:
        for n in names:
            if r.get(n, "") != "":
                r[n] = kind(r[n])
    return rows


def load_europe_cells(info: SourceInfo, root: Path) -> list[dict]:
    # TODO real: average the ELSUS v2 raster (classes 1-5) over each 0.5 degree
    # land cell, and sum the GHSL population grid over the same cell.
    rows = _num(_csv(info, root), "lat_min", "lat_max", "lon_min", "lon_max", "susceptibility")
    return _num(rows, "population", kind=int)


def load_europe_rain(info: SourceInfo, root: Path) -> list[dict]:
    # TODO real: one Open-Meteo request per batch of cell centres (the API takes
    # many coordinates at once): sum hourly precipitation over the next 72 h;
    # dry days from ERA5-Land daily totals below 1 mm.
    return _num(_csv(info, root), "rain_72h_mm", "dry_days")


def load_zones(info: SourceInfo, root: Path) -> list[dict]:
    # TODO real: sample the ELSUS raster (or the national map) at the grid of the
    # region bbox, one record per cell with susceptibility class 1-5.
    rows = _num(_csv(info, root), "col", "row", "susceptibility", "slope_deg", kind=int)
    return _num(rows, "lat_min", "lat_max", "lon_min", "lon_max")


def load_scenarios(info: SourceInfo, root: Path) -> list[dict]:
    # TODO real: add a "live" scenario from the Open-Meteo forecast (sum of hourly
    # precipitation over the next 72 h per zone) and dry days from ERA5-Land.
    return _num(_csv(info, root), "rain_72h_mm", "dry_days")


def load_assets(info: SourceInfo, root: Path) -> list[dict]:
    # TODO real: Overpass query for highway=* segments, bridges and buildings in
    # the bbox; use the OSM id as asset_id and keep name, type and geometry.
    return _num(_csv(info, root), "lat", "lon", "lat2", "lon2", "criticality", "population")


def load_boreholes(info: SourceInfo, root: Path) -> list[dict]:
    # TODO real: query the geological survey; keep only id, location, soil class,
    # depth to bedrock, and the URL of the original record.
    return _num(_csv(info, root), "lat", "lon", "depth_to_bedrock_m")


def load_landslides(info: SourceInfo, root: Path) -> list[dict]:
    # TODO real: IFFI or NASA Global Landslide Catalog points in the bbox, with a
    # link to each record.
    return _num(_csv(info, root), "lat", "lon")


def load_inspections(info: SourceInfo, root: Path) -> list[dict]:
    # Stays a mock: in a real data space this would arrive through the road
    # operator's connector, only after the usage policy is accepted.
    rows = _csv(info, root)
    for r in rows:
        r["cracks_observed"] = r["cracks_observed"].lower() == "true"
        r["drainage_blocked"] = r["drainage_blocked"].lower() == "true"
    return rows


def load_measures(info: SourceInfo, root: Path) -> list[dict]:
    rows = _num(_csv(info, root), "cost_eur", "hazard_reduction")
    for r in rows:
        r["applies_to"] = r["applies_to"].split()
    return rows


LOADERS = {"europe_cells": load_europe_cells, "europe_rain": load_europe_rain, "zones": load_zones, "scenarios": load_scenarios, "assets": load_assets, "boreholes": load_boreholes,
           "landslides": load_landslides, "inspections": load_inspections, "measures": load_measures}


def load_all(root: Path = ROOT, config: Path | None = None) -> DataBundle:
    region, pilot, sources = read_config(config or root / "config" / "sources.toml")
    bundle = DataBundle(region=region, sources=sources, pilot=pilot)
    for layer, loader in LOADERS.items():
        setattr(bundle, layer, loader(sources[layer], root))
    return bundle
