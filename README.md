# Hackathon template

A starting point for a team hackathon project with people and coding agents, with the [agent-harness](https://github.com/luca-bettermann/agent-harness) skills installed and set up.

## Our project: landslide early-warning triage (Team 1)

The plan is in [docs/Plan proposal.md](docs/Plan%20proposal.md). The region is **Europe**, in two levels: a Europe-wide screening on a 0.5° grid says where to look, and the asset triage in a pilot valley says what to do there. The first draft runs on **example data** (a synthetic Europe grid and a Dolomites-like pilot valley in `data/example/`); every layer has a slot in [config/sources.toml](config/sources.toml) for the real dataset, listed in [docs/Data sources.md](docs/Data%20sources.md).

It needs Python 3.11+. From the repository root:

```
python -m venv .venv
.venv\Scripts\activate            # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
$env:PYTHONPATH = "src"            # macOS/Linux: export PYTHONPATH=src
python -m landslide_triage build   # writes the website to build/site/ (graphs in build/site/graph/)
python -m landslide_triage serve   # builds, then opens it on http://127.0.0.1:8791
python -m landslide_triage query red_assets --scenario storm
python -m landslide_triage query europe_hotspots --scenario storm
python -m pytest
```

The website has five pages, and "View as" in the header switches between civil protection, the road operator and a resident:

- **Overview**: the situation now and the three steps, from Europe to a decision.
- **Live map**: Europe on a globe, with the simulation on the left (weather scenario, your own storm to drag across the map, rain amount, a warmer climate, dry days, the data-space share and the model thresholds) and the results on the right. Click the pilot valley to drill down to its roads and places, with terrain, satellite imagery and 3D.
- **Assets & actions**: every asset with its level, reasons, actions and evidence, and the budget planner with the guardrails on or off.
- **Data & sources**: the sources, the usage policy, the knowledge graph, the SPARQL queries with their results, and downloads.
- **How it works**: the method, with charts that follow the simulation, and a check that the browser model gives the same answers as Python.

The map uses MapLibre GL JS with OpenFreeMap tiles, AWS terrain tiles and Sentinel-2 imagery, so it needs an internet connection but no API key. `python -m landslide_triage example-data` regenerates the example CSVs. With Node.js installed, `python -m pytest` also runs the browser model against the Python results.

To plug in a real layer: set its section in `config/sources.toml` to `status = "real"` with the dataset's details, and fill in the loader marked `# TODO real:` in `src/landslide_triage/sources.py`.

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/environment-dark.svg">
  <img alt="Instructions sit above Knowledge, Tasks and Code and instruct each of them; retro loops on Instructions. Knowledge and Tasks connect by scope and promote, Tasks and Code by implement and close; verify loops on Code." src=".github/environment-light.svg">
</picture>

Each arrow is a skill you call in your agent:

| Call | What it does |
| --- | --- |
| `/scope` | grills you on an idea, then cuts it into issues with acceptance criteria |
| `/implement` | works one issue on its own branch |
| `/verify` | checks the work against every criterion |
| `/close` | ticks the criteria, writes the outcome, merges |
| `/promote` | moves what lasts into `docs/` |
| `/retro` | proposes changes to `AGENTS.md` and the skills |

`AGENTS.md` says where code, data, knowledge and tasks go. The [agent-harness README](https://github.com/luca-bettermann/agent-harness#readme) explains the concept.

## Start

1. Click **Use this template**, clone your new repository and run `git config pull.rebase true` in it once.
2. Write your mission at the top of `docs/index.md`. The `docs/` folder opens as an [Obsidian](https://obsidian.md) vault.
3. Pick your task manager. By default, tasks are local Markdown files in `.scratch/`. For Linear, connect its MCP server (Claude Code: `claude mcp add --transport http linear-server https://mcp.linear.app/mcp`, then sign in through `/mcp`) and tell your agent: "We use Linear, team ABC."
4. Run `/scope`.

## See the board

```
python scripts/board.py
```

It fetches, warns if your checkout is behind, then prints every ticket in `.scratch/` with its status, assignee and blockers, and lists the tickets that are ready to start. Add `--ready` for only those, `--no-fetch` to stay offline. It needs Python 3.8+ and nothing else.

<details>
<summary><strong>Windows: Claude Code doesn't list the skills</strong></summary>

Git on Windows checks out the links in `.claude/skills/` as plain text files unless symbolic links are enabled. Turn on Developer Mode and clone with `git clone -c core.symlinks=true …`, or replace the folder with a junction from the repository root:

```bat
rmdir /s /q .claude\skills
mklink /J .claude\skills .agents\skills
```

</details>

## Beyond the hackathon

The skills are [agent-harness](https://github.com/luca-bettermann/agent-harness) v1.0.0, built from [Matt Pocock's skills](https://github.com/mattpocock/skills). For your own projects, install them with `npx skills add luca-bettermann/agent-harness -g` and run `/setup-agent-harness` in each project.

## License

MIT, see [LICENSE](LICENSE). The skills carry Matt Pocock's MIT license in each folder they are built from.
