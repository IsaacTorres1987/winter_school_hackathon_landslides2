"""Command line: python -m landslide_triage <command>

    example-data   regenerate the synthetic data in data/example/
    build          run all scenarios, write build/dashboard.html and build/graph/*.ttl
    query NAME     run src/landslide_triage/queries/NAME.rq on one scenario's graph
"""

from __future__ import annotations

import argparse
import sys

from .sources import ROOT


def main(argv: list[str] | None = None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    p = argparse.ArgumentParser(prog="python -m landslide_triage")
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("example-data", help="regenerate data/example/")
    sub.add_parser("build", help="write build/dashboard.html")
    q = sub.add_parser("query", help="run a SPARQL query file")
    q.add_argument("name", help="file name in queries/ without .rq, e.g. red_assets or europe_hotspots")
    q.add_argument("--scenario", default="drought_storm")
    q.add_argument("--open-only", action="store_true", help="without the shared inspections")
    args = p.parse_args(argv)

    if args.cmd == "example-data":
        from .example_data import write_all
        for path in write_all(ROOT / "data" / "example"):
            print("wrote", path.relative_to(ROOT))
    elif args.cmd == "build":
        from .dashboard import build
        target = build()
        print("wrote", target.relative_to(ROOT), "and build/graph/*.ttl")
    else:
        from .graph import build_graph, run_query
        from .screening import screen
        from .sources import load_all
        from .triage import triage
        data = load_all()
        shared = not args.open_only
        g = build_graph(data, args.scenario, triage(data, args.scenario, shared), shared,
                        screening=screen(data, args.scenario))
        rows = run_query(g, args.name)
        for row in rows:
            print(" | ".join(f"{k}={v}" for k, v in row.items()))
        print(f"{len(rows)} row(s) from a graph of {len(g)} triples")
    return 0


if __name__ == "__main__":
    sys.exit(main())
