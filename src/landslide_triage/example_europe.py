"""Synthetic Europe-wide screening grid: the example data for level 1.

Level 1 screens all of Europe on a 0.5 degree grid: mean landslide
susceptibility and population per cell, and 72 h rain per scenario. Level 2 is
the asset triage in the pilot valley (example_data.py), which sits in the
cell E011.5N46.0 in the Eastern Alps.

Everything here is invented and deliberately coarse: a hand-drawn coastline,
mountain ranges as smooth blobs, cities as points. The real layers replace it
(ticket 03: ELSUS v2 aggregated per cell; ticket 05: Open-Meteo / ERA5-Land per
cell centre; GHSL population grid for exposure).
"""

from __future__ import annotations

import math

STEP = 0.5
LAT_MIN, LAT_MAX = 35.0, 71.5
LON_MIN, LON_MAX = -11.0, 32.0
PILOT_CELL = "E011.5N46.0"

# Crude coastlines as (lon, lat) rings. Good enough to make the grid look like
# Europe; the real grid comes from the land cells of the ELSUS raster.
MAINLAND = [
    (-9.0, 37.0), (-9.5, 38.8), (-8.8, 41.0), (-9.3, 43.0), (-8.0, 43.7), (-3.8, 43.5), (-1.5, 43.4),
    (-1.2, 45.0), (-1.2, 46.2), (-2.2, 47.2), (-4.7, 48.0), (-4.5, 48.6), (-3.0, 48.8), (-1.6, 48.7),
    (-1.9, 49.7), (-1.2, 49.6), (0.2, 49.5), (1.6, 50.2), (1.6, 50.9), (3.2, 51.3), (4.0, 51.9),
    (4.8, 52.9), (6.9, 53.4), (8.6, 53.9), (8.6, 55.0), (8.1, 55.6), (8.6, 57.1), (10.6, 57.7),
    (10.3, 56.6), (10.9, 56.3), (9.9, 55.0), (10.9, 54.4), (12.0, 54.2), (14.2, 53.9), (16.0, 54.3),
    (18.5, 54.8), (19.9, 54.9), (21.1, 55.7), (21.0, 56.8), (22.0, 57.6), (23.6, 57.0), (24.4, 57.9),
    (23.5, 58.5), (23.5, 59.3), (25.5, 59.6), (28.0, 59.5), (30.3, 59.9), (28.0, 60.5), (25.0, 60.2),
    (22.3, 60.1), (21.4, 61.6), (21.6, 63.2), (24.0, 64.6), (25.4, 65.0), (24.2, 65.8), (22.1, 65.6),
    (20.3, 63.8), (17.6, 62.5), (17.3, 60.7), (18.9, 59.9), (18.0, 59.0), (16.5, 57.5), (16.4, 56.2),
    (14.2, 55.4), (12.9, 55.4), (12.6, 56.1), (11.9, 57.7), (11.2, 58.9), (10.6, 59.9), (9.5, 59.0),
    (8.0, 58.1), (6.2, 58.1), (5.6, 58.9), (5.0, 60.4), (5.0, 62.0), (7.0, 62.8), (8.5, 63.4),
    (11.0, 64.8), (12.5, 66.0), (14.0, 67.2), (15.5, 68.3), (17.5, 69.2), (19.0, 69.8), (21.0, 70.2),
    (23.7, 70.7), (25.8, 71.1), (28.0, 71.0), (31.0, 70.4), (32.0, 69.8), (32.0, 46.6), (30.7, 46.5),
    (29.7, 45.3), (28.7, 44.2), (27.9, 43.2), (28.0, 41.9), (29.0, 41.2), (28.0, 41.0), (26.6, 40.4),
    (26.2, 40.6), (25.5, 40.9), (24.0, 40.8), (22.9, 40.6), (22.7, 39.4), (24.0, 38.1), (23.2, 37.9),
    (23.1, 36.5), (22.4, 36.4), (21.7, 36.8), (21.3, 37.7), (21.1, 38.3), (20.7, 39.1), (20.1, 39.6),
    (19.4, 40.3), (19.5, 41.8), (18.5, 42.4), (17.0, 43.2), (16.4, 43.5), (15.2, 44.2), (14.5, 45.2),
    (13.6, 45.1), (13.8, 45.7), (12.4, 45.4), (12.3, 44.5), (13.6, 43.6), (14.8, 42.1), (16.0, 41.9),
    (17.5, 40.8), (18.5, 40.1), (17.1, 39.4), (17.1, 39.0), (16.6, 38.4), (15.7, 37.9), (15.8, 39.0),
    (15.6, 40.1), (14.3, 40.8), (13.0, 41.3), (12.3, 41.8), (11.0, 42.5), (10.3, 43.6), (9.0, 44.4),
    (7.5, 43.8), (6.2, 43.1), (5.0, 43.3), (3.1, 43.1), (3.2, 41.9), (2.0, 41.2), (0.9, 41.0),
    (-0.3, 39.5), (0.2, 38.8), (-0.5, 38.3), (-0.9, 37.6), (-2.1, 36.7), (-4.4, 36.7), (-5.6, 36.0),
    (-6.3, 36.5), (-7.4, 37.2),
]
ISLANDS = [
    [(-5.7, 50.1), (-3.0, 50.7), (1.4, 51.2), (1.7, 52.7), (0.3, 53.4), (-0.1, 54.5), (-1.6, 55.6),
     (-2.6, 56.3), (-1.8, 57.5), (-3.3, 58.6), (-5.0, 58.6), (-5.7, 57.5), (-6.2, 56.6), (-5.6, 55.3),
     (-4.9, 54.8), (-3.2, 54.9), (-3.4, 54.0), (-3.0, 53.3), (-4.6, 53.3), (-4.1, 52.3), (-5.3, 51.8),
     (-3.2, 51.4), (-4.2, 51.2)],                                                     # Great Britain
    [(-6.0, 52.2), (-6.2, 53.6), (-5.5, 54.6), (-6.5, 55.3), (-8.3, 55.2), (-10.0, 54.2), (-9.9, 53.3),
     (-10.4, 52.1), (-9.6, 51.5), (-8.2, 51.8)],                                       # Ireland
    [(9.4, 43.0), (9.6, 42.1), (9.2, 41.4), (8.6, 41.9), (8.6, 42.6)],                # Corsica
    [(9.6, 41.0), (9.7, 39.2), (8.9, 39.0), (8.4, 39.0), (8.4, 40.6), (8.2, 41.0)],   # Sardinia
    [(12.4, 38.0), (15.6, 38.3), (15.1, 36.7), (12.5, 37.6)],                          # Sicily
    [(23.5, 35.6), (26.3, 35.3), (24.0, 35.0)],                                        # Crete
    [(10.0, 55.6), (12.6, 56.0), (12.4, 54.9), (10.4, 55.0)],                          # Danish islands
]

# Mountain ranges as (lat, lon, sigma_lat, sigma_lon, strength): where the
# synthetic susceptibility is high.
RANGES = [
    (45.4, 7.0, 0.6, 0.8, 1.0), (46.4, 8.6, 0.5, 1.2, 1.0), (46.6, 11.0, 0.5, 1.4, 1.1),   # Alps
    (46.5, 13.2, 0.5, 1.0, 1.0), (47.3, 14.5, 0.5, 1.4, 0.7),
    (42.7, 0.5, 0.35, 2.0, 0.9), (43.0, -5.0, 0.3, 1.6, 0.6),                              # Pyrenees, Cantabrians
    (37.1, -3.3, 0.35, 1.2, 0.6), (40.3, -4.5, 0.3, 1.5, 0.4),                             # Betics, Central System
    (44.2, 10.3, 0.4, 1.0, 0.9), (42.8, 13.2, 0.6, 0.6, 0.9), (41.0, 15.2, 0.6, 0.7, 0.8),  # Apennines
    (39.2, 16.3, 0.6, 0.4, 0.8), (37.9, 14.5, 0.3, 0.8, 0.6),
    (49.3, 20.0, 0.4, 1.6, 0.8), (48.3, 24.0, 0.6, 1.0, 0.9), (46.3, 25.7, 0.7, 0.5, 0.9),  # Carpathians
    (45.5, 23.2, 0.4, 1.2, 0.8),
    (44.0, 17.5, 0.8, 1.2, 0.7), (42.6, 19.8, 0.6, 1.0, 0.8), (42.7, 24.8, 0.3, 1.8, 0.6),  # Dinarides, Balkans
    (39.8, 21.3, 0.8, 0.5, 0.7), (41.8, 23.5, 0.4, 0.6, 0.6),                              # Pindus, Rila
    (60.8, 7.5, 1.2, 1.0, 0.9), (63.0, 10.5, 1.0, 1.0, 0.6), (66.5, 15.0, 1.2, 1.2, 0.7),   # Scandinavian mountains
    (69.0, 19.5, 0.6, 1.5, 0.6),
    (57.0, -4.8, 0.7, 0.8, 0.6), (54.5, -3.1, 0.3, 0.4, 0.4), (52.8, -3.8, 0.4, 0.4, 0.3),  # UK uplands
    (45.3, 2.8, 0.5, 0.6, 0.4), (48.1, 7.9, 0.4, 0.4, 0.3), (50.7, 16.0, 0.3, 1.0, 0.3),    # Massif Central, Vosges, Sudetes
]

# (name, lat, lon, people): exposure, and names for the cells.
CITIES = [
    ("London", 51.5, -0.1, 9_000_000), ("Paris", 48.86, 2.35, 11_000_000), ("Madrid", 40.4, -3.7, 6_700_000),
    ("Barcelona", 41.4, 2.2, 5_500_000), ("Rome", 41.9, 12.5, 4_300_000), ("Milan", 45.46, 9.19, 4_300_000),
    ("Naples", 40.85, 14.27, 3_000_000), ("Berlin", 52.52, 13.4, 4_500_000), ("Hamburg", 53.55, 10.0, 2_500_000),
    ("Munich", 48.14, 11.58, 2_600_000), ("Ruhr", 51.45, 7.0, 5_000_000), ("Frankfurt", 50.1, 8.7, 2_300_000),
    ("Vienna", 48.2, 16.37, 2_000_000), ("Budapest", 47.5, 19.04, 1_800_000), ("Warsaw", 52.23, 21.0, 1_800_000),
    ("Prague", 50.08, 14.4, 1_300_000), ("Brussels", 50.85, 4.35, 2_100_000), ("Randstad", 52.2, 4.6, 7_000_000),
    ("Lisbon", 38.72, -9.14, 2_900_000), ("Porto", 41.15, -8.6, 1_700_000), ("Athens", 37.98, 23.73, 3_700_000),
    ("Bucharest", 44.43, 26.1, 2_200_000), ("Sofia", 42.7, 23.32, 1_300_000), ("Belgrade", 44.8, 20.46, 1_400_000),
    ("Zagreb", 45.81, 15.98, 800_000), ("Stockholm", 59.33, 18.07, 1_600_000), ("Copenhagen", 55.68, 12.57, 2_000_000),
    ("Oslo", 59.91, 10.75, 1_000_000), ("Helsinki", 60.17, 24.94, 1_300_000), ("Manchester", 53.48, -2.24, 2_800_000),
    ("Birmingham", 52.48, -1.9, 2_900_000), ("Glasgow", 55.86, -4.25, 1_800_000), ("Dublin", 53.35, -6.26, 1_900_000),
    ("Lyon", 45.76, 4.84, 2_300_000), ("Marseille", 43.3, 5.37, 1_900_000), ("Turin", 45.07, 7.69, 2_200_000),
    ("Genoa", 44.41, 8.93, 800_000), ("Bologna", 44.49, 11.34, 1_000_000), ("Florence", 43.77, 11.25, 1_000_000),
    ("Valencia", 39.47, -0.38, 1_800_000), ("Seville", 37.39, -5.98, 1_500_000), ("Krakow", 50.06, 19.94, 1_500_000),
    ("Katowice", 50.26, 19.02, 2_500_000), ("Thessaloniki", 40.64, 22.94, 1_000_000), ("Riga", 56.95, 24.1, 900_000),
    ("Vilnius", 54.69, 25.28, 700_000), ("Kyiv", 50.45, 30.52, 3_500_000), ("Minsk", 53.9, 27.56, 2_000_000),
    ("Lviv", 49.84, 24.03, 800_000), ("Chisinau", 47.01, 28.86, 700_000), ("Odesa", 46.48, 30.73, 1_000_000),
    ("Istanbul", 41.01, 28.97, 8_000_000), ("Innsbruck", 47.27, 11.39, 300_000), ("Bolzano", 46.5, 11.35, 250_000),
    ("Trento", 46.07, 11.12, 200_000), ("Belluno", 46.14, 12.22, 120_000), ("Udine", 46.06, 13.24, 250_000),
    ("Ljubljana", 46.06, 14.51, 550_000), ("Grenoble", 45.19, 5.72, 700_000), ("Lugano", 46.0, 8.95, 150_000),
    ("Bergen", 60.39, 5.32, 400_000), ("Andorra", 42.51, 1.52, 80_000), ("L'Aquila", 42.35, 13.4, 70_000),
    ("Cosenza", 39.3, 16.25, 250_000), ("Brasov", 45.66, 25.6, 400_000), ("Zakopane", 49.3, 19.95, 60_000),
    ("Sarajevo", 43.86, 18.41, 550_000), ("Granada", 37.18, -3.6, 500_000), ("Trondheim", 63.43, 10.4, 200_000),
    ("Tromso", 69.65, 18.96, 80_000), ("Clermont-Ferrand", 45.78, 3.08, 300_000), ("Salzburg", 47.8, 13.04, 350_000),
    ("Graz", 47.07, 15.44, 450_000), ("Bern", 46.95, 7.45, 450_000), ("Zurich", 47.37, 8.54, 1_400_000),
]


def _inside(lon: float, lat: float, ring: list[tuple[float, float]]) -> bool:
    inside = False
    for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
        if (y1 > lat) != (y2 > lat) and lon < x1 + (lat - y1) * (x2 - x1) / (y2 - y1):
            inside = not inside
    return inside


def is_land(lat: float, lon: float) -> bool:
    return any(_inside(lon, lat, ring) for ring in [MAINLAND, *ISLANDS])


def _blob(lat: float, lon: float, c_lat: float, c_lon: float, s_lat: float, s_lon: float) -> float:
    return math.exp(-0.5 * (((lat - c_lat) / s_lat) ** 2 + ((lon - c_lon) / s_lon) ** 2))


def mountains(lat: float, lon: float) -> float:
    """0 (lowland) to 1 (high mountains)."""
    return min(1.0, sum(k * _blob(lat, lon, a, b, sa, sb) for a, b, sa, sb, k in RANGES))


def _noise(i: int, j: int) -> float:
    """Deterministic texture in [-1, 1], no randomness."""
    return ((i * 73 + j * 151 + i * j * 7) % 41) / 20.0 - 1.0


def cell_id(lat_min: float, lon_min: float) -> str:
    ew = "E" if lon_min >= 0 else "W"
    return f"{ew}{abs(lon_min):05.1f}N{lat_min:04.1f}"


def _nearest_city(lat: float, lon: float) -> tuple[str, float]:
    best = min(CITIES, key=lambda c: (c[1] - lat) ** 2 + ((c[2] - lon) * math.cos(math.radians(lat))) ** 2)
    d = math.hypot(best[1] - lat, (best[2] - lon) * math.cos(math.radians(lat))) * 111.0
    return best[0], d


def cells() -> list[dict]:
    out = []
    n_rows = round((LAT_MAX - LAT_MIN) / STEP)
    n_cols = round((LON_MAX - LON_MIN) / STEP)
    for i in range(n_rows):
        for j in range(n_cols):
            lat0, lon0 = LAT_MIN + i * STEP, LON_MIN + j * STEP
            lat, lon = lat0 + STEP / 2, lon0 + STEP / 2
            if not is_land(lat, lon):
                continue
            m = mountains(lat, lon)
            susc = max(1.0, min(5.0, 1.0 + 4.0 * m + 0.35 * _noise(i, j)))
            area = (STEP * 111.0) * (STEP * 111.0 * math.cos(math.radians(lat)))
            density = (95 if lat < 55 else 22 if lat < 62 else 4) * (1 - 0.55 * m) * (1 + 0.3 * _noise(j, i))
            people = area * density
            for _, c_lat, c_lon, pop in CITIES:
                if lat0 <= c_lat < lat0 + STEP and lon0 <= c_lon < lon0 + STEP:
                    people += pop
            near, dist = _nearest_city(lat, lon)
            out.append({
                "cell_id": cell_id(lat0, lon0),
                "lat_min": lat0, "lat_max": lat0 + STEP, "lon_min": lon0, "lon_max": lon0 + STEP,
                "susceptibility": round(susc, 2), "population": int(round(people, -2)),
                "near": f"near {near}" if dist < 60 else f"{round(dist, -1):.0f} km from {near}",
            })
    return out


def _storm_rain(lat: float, lon: float) -> float:
    """A Genoa low stalling against the Eastern Alps, plus a second cell over the Carpathians."""
    return (12 + 170 * _blob(lat, lon, 46.3, 13.6, 1.0, 2.0) + 120 * _blob(lat, lon, 44.4, 9.0, 0.6, 1.3)
            + 105 * _blob(lat, lon, 47.3, 24.8, 0.9, 1.6) + 60 * _blob(lat, lon, 61.0, 5.8, 1.2, 1.0))


def rain_rows(scenarios: list[tuple[str, str]], grid: list[dict]) -> list[dict]:
    out = []
    for sid, label in scenarios:
        for c in grid:
            lat, lon = (c["lat_min"] + c["lat_max"]) / 2, (c["lon_min"] + c["lon_max"]) / 2
            i, j = int((lat - LAT_MIN) / STEP), int((lon - LON_MIN) / STEP)
            if sid == "calm":
                rain, dry = 8 + 10 * mountains(lat, lon) + 4 * _noise(i, j), 6
            elif sid == "storm":
                rain, dry = _storm_rain(lat, lon) * (1 + 0.08 * _noise(i, j)), 4
            else:  # the same storm after a long, hot summer: drier in the south
                rain = 0.85 * _storm_rain(lat, lon) * (1 + 0.08 * _noise(i, j))
                dry = 48 if lat < 50 else 30 if lat < 56 else 14
            out.append({"scenario_id": sid, "label": label, "cell_id": c["cell_id"],
                        "rain_72h_mm": round(max(0.0, rain)), "dry_days": dry})
    return out
