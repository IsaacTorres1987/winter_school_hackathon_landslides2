# Hackathon template

A starting point for a team hackathon project with people and coding agents. It comes with the [agent-harness](https://github.com/luca-bettermann/agent-harness) skills installed and set up for a three-day team project: tasks as local Markdown files or in Linear, knowledge in an Obsidian vault, code and data in this repo.

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/environment-dark.svg">
  <img alt="Instructions sit above Knowledge, Tasks and Code and instruct each of them; retro loops on Instructions. Knowledge and Tasks connect by scope and promote, Tasks and Code by implement and close; verify loops on Code." src=".github/environment-light.svg">
</picture>

Work lives in four buckets: **Instructions** (`AGENTS.md` and the skills), **Knowledge** (`docs/`), **Tasks** (`.scratch/` or Linear) and **Code** (`src/`, `data/`). Each arrow is a skill you call in your agent:

| Call | When | What it does |
| --- | --- | --- |
| `/scope` | you have an idea or a goal | grills you on the intent, then cuts it into issues with acceptance criteria |
| `/implement` | an issue is ready | works one issue on its own branch, checks first |
| `/verify` | you want to see that it works | checks the work against every criterion; `implement` and `close` run it too |
| `/close` | the criteria are met | ticks the criteria, writes the outcome, merges, sets the issue Done |
| `/promote` | an issue is closed | moves what lasts into `docs/` and marks the issue `promoted` |
| `/retro` | after a session | proposes changes to `AGENTS.md` and the skills |

The [agent-harness README](https://github.com/luca-bettermann/agent-harness#readme) explains the concept and its three principles.

## Start

1. Click **Use this template** and create your team's repository. It can be private.
2. Clone it, run `git config pull.rebase true` in it once, so pulls keep the history a straight line, and open it in your coding agent.
3. Open `docs/` in [Obsidian](https://obsidian.md). Optional: the community plugin [Obsidian Git](https://github.com/Vinzent03/obsidian-git) pulls when the vault opens, so you read the team's latest pages.

## Start with

1. Write your mission at the top of `docs/index.md`.
2. Pick your task manager. By default, tasks are local Markdown files in `.scratch/`. For Linear, connect its MCP server (Claude Code: `claude mcp add --transport http linear-server https://mcp.linear.app/mcp`, then sign in through `/mcp`) and tell your agent: "We use Linear, team ABC." ABC is the prefix in issue IDs like ABC-12.
3. Run `/scope`.

## What is inside

```text
hackathon-template/
├── .github/           the concept graphic, from agent-harness v1.0.0
├── .agents/skills/    core: the agent-harness skills, installed unchanged
├── .claude/skills/    core: links to .agents/skills/, for Claude Code
├── AGENTS.md          the team rules: where code, data, knowledge and tasks go
├── CLAUDE.md          one line, @AGENTS.md, for Claude Code
├── docs/              Obsidian vault: index.md, raw/ for sources, personal/ for drafts (gitignored)
│   └── agents/        tells the skills: .scratch/ or Linear for tasks, docs/ for knowledge
├── src/               code
├── data/              data files; large files through Git LFS
└── .gitignore         verify/, docs/personal/, .env and local files
```

Large files in `data/` (models, scans, archives) go through [Git LFS](https://git-lfs.com): `git lfs track "data/*.ifc"`, then commit `.gitattributes`.

<details>
<summary><strong>Windows: Claude Code doesn't list the skills</strong></summary>

Git on Windows checks out the links in `.claude/skills/` as plain text files unless symbolic links are enabled. Turn on Developer Mode and clone with `git clone -c core.symlinks=true …`, or replace the folder with a junction from the repository root:

```bat
rmdir /s /q .claude\skills
mklink /J .claude\skills .agents\skills
```

</details>

## Where the core comes from

The skills in `.agents/skills/` are [agent-harness](https://github.com/luca-bettermann/agent-harness) v1.0.0, built from [Matt Pocock's skills](https://github.com/mattpocock/skills) (MIT). They are your team's copy: change them as you learn, `/retro` proposes what to change.

How this template was built:

1. `npx skills add luca-bettermann/agent-harness@v1.0.0`: the skills, unchanged.
2. The answers `/setup-agent-harness` asks for: local Markdown for tasks, with a Linear version beside it, and `docs/` as the knowledge base. They are in `docs/agents/` and `.gitignore`.
3. By hand: `AGENTS.md`, the `docs/` vault, `src/` and `data/`.

## Your own projects

Install the skills once on your machine, for every agent you use:

```sh
npx skills add luca-bettermann/agent-harness -g
```

Then run `/setup-agent-harness` once in each project.

## License

MIT, see [LICENSE](LICENSE). The skills carry Matt Pocock's MIT license in each folder they are built from.
