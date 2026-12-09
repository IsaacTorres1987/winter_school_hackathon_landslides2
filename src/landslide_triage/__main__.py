"""Command line: python -m landslide_triage <command>

    example-data   regenerate the synthetic data in data/example/
    build          run all scenarios, write the website to build/site/ (graphs in build/site/graph/)
    serve          build, then serve build/site/ on http://127.0.0.1:8791 and open it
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
    sub.add_parser("build", help="write the website to build/site/")
    s = sub.add_parser("serve", help="build, then serve the website locally")
    s.add_argument("--port", type=int, default=8791)
    s.add_argument("--no-open", action="store_true", help="do not open a browser")
    q = sub.add_parser("query", help="run a SPARQL query file")
    q.add_argument("name", help="file name in queries/ without .rq, e.g. red_assets or europe_hotspots")
    q.add_argument("--scenario", default="drought_storm")
    q.add_argument("--open-only", action="store_true", help="without the shared inspections")
    args = p.parse_args(argv)

    if args.cmd == "example-data":
        from .example_data import write_all
        for path in write_all(ROOT / "data" / "example"):
            print("wrote", path.relative_to(ROOT))
    elif args.cmd in ("build", "serve"):
        from .website import build
        index = build()
        print("wrote", index.parent.relative_to(ROOT), "(website, data bundle, graphs as Turtle)")
        if args.cmd == "serve":
            import functools
            import http.server
            import webbrowser
            handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(index.parent))
            url = f"http://127.0.0.1:{args.port}/"
            with http.server.ThreadingHTTPServer(("127.0.0.1", args.port), handler) as httpd:
                print("serving", url, "(Ctrl+C to stop)")
                if not args.no_open:
                    webbrowser.open(url)
                try:
                    httpd.serve_forever()
                except KeyboardInterrupt:
                    pass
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
