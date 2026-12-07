# Hackathon template

A starting point for a team hackathon project with people and coding agents. It comes with the [agent-harness](https://github.com/luca-bettermann/agent-harness) skills installed and set up for a three-day team project: tasks in Linear, knowledge in an Obsidian vault, code and data in this repo.

## Start

1. Click **Use this template** and create your team's repository. It can be private.
2. Clone it, and open it in your coding agent.
3. Connect Linear: add its MCP server to your agent (Claude Code: `claude mcp add --transport http linear-server https://mcp.linear.app/mcp`, then sign in through `/mcp`).
4. Put your Linear team identifier into `docs/agents/issue-tracker.md`, or tell your agent: "Our Linear team is ABC." The identifier is the prefix in issue IDs like ABC-12, not a secret; access goes through each person's own sign-in.
5. Open `docs/` in [Obsidian](https://obsidian.md) and write your mission or project at the top of `docs/index.md`.
6. Start with `/plan`.

## What is inside

```text
hackathon-template/
├── .agents/skills/    core: the agent-harness skills, installed unchanged
├── .claude/skills/    core: links to .agents/skills/, for Claude Code
├── AGENTS.md          the team rules: where code, data, knowledge and tasks go
├── CLAUDE.md          one line, @AGENTS.md, for Claude Code
├── docs/              Obsidian vault: index.md; raw/ and personal/ (gitignored) when first used
│   └── agents/        tells the skills: Linear for tasks, docs/ for knowledge
├── src/               code
├── data/              data files; large files through Git LFS
└── .gitignore         verify/, docs/personal/, .env and local files
```

The six skills are the arrows of the agent harness: `/plan`, `/implement`, `/verify`, `/close`, `/promote` and `/retro`. The [agent-harness README](https://github.com/luca-bettermann/agent-harness#readme) explains the concept.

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
2. The answers `/setup-agent-harness` asks for: Linear for tasks, `docs/` as the knowledge base. They are in `docs/agents/` and `.gitignore`.
3. By hand: `AGENTS.md`, the `docs/` vault, `src/` and `data/`.

## Your own projects

Install the skills once on your machine, for every agent you use:

```sh
npx skills add luca-bettermann/agent-harness -g
```

Then run `/setup-agent-harness` once in each project.

## License

MIT, see [LICENSE](LICENSE). The skills carry Matt Pocock's MIT license in each folder they are built from.
