# Agent Memory & Session Management Protocol

> **Read this file at the start of every session. Then read `CURRENT_TASK.md` to resume work.**

## Session Start Protocol

1. **Invoke `/session start`** if the skill is available — it loads all tiers automatically.
2. If `/session` is unavailable, do manually:
   - *(Optional)* Read `~/.agents/preferences/` and `~/.agents/facts/` if accessible. **If access is denied or the directory does not exist, skip silently — do not error.**
   - Read `AGENTS.md` and `.agents/CONTEXT.md` for project context.
   - Read `.agents/CURRENT_TASK.md` to resume the last state.
3. Confirm to user: current task, last completed step, next action.

**Do not read the entire codebase upfront.** Read files on demand only when needed.

## Session End Protocol

1. **Invoke `/session end`** if the skill is available.
2. If unavailable, do manually:
   - Overwrite `CURRENT_TASK.md` with current state (see format below).
   - Append new decisions to `MEMORY.md`.
   - *(Optional)* Sync global memory via `save_memory` or `~/.agents/` if accessible. **Skip silently if not accessible.**
3. Confirm: "Session saved. Next: [one-sentence handoff]."

## Global Memory (MCP)

If `@modelcontextprotocol/server-memory` is configured, it is the primary global memory tier. Check for `search_nodes`, `create_entities`, and `add_observations` in available tools at session start.

### Entity conventions

**Category entities** (cross-project user facts):
- `UserPreferences` — language, formatting, communication style
- `CodingStyle` — naming, error handling, commit conventions
- `ToolPreferences` — preferred CLIs, shells, task runners

**Project entities** (repo-scoped facts):
- Named after this repository (cwd basename, lowercased, hyphens for spaces)
- Observations: project-specific conventions Claude should remember

Both category and project entities are supported and used together.

### User commands

| User says | Agent does |
| --- | --- |
| "log this globally: [fact]" | Writes observation to appropriate MCP category entity |
| "remember for this project: [fact]" | Writes observation to project entity in MCP |

### Fallback chain

If MCP is not available: `save_memory` → `~/.agents/` → skip silently.

## File Formats

### `CURRENT_TASK.md` — overwrite each session end

```markdown
## Objective
[what we are trying to achieve]

## Status
IN_PROGRESS | BLOCKED | REVIEW | DONE

## Completed Steps
- [x] Step

## Remaining Steps
- [ ] Step

## Open Questions / Blockers
- [question or blocker]

## Files Modified This Session
- path/to/file — [what changed and why]

## Next Action
[single concrete next step]

## Last Updated
YYYY-MM-DD
```

### `MEMORY.md` — append only, never rewrite existing entries

```markdown
## YYYY-MM-DD — [short title]
**Decision:** [what was decided]
**Reason:** [why]
**Alternatives rejected:** [what else was considered]

---
```

## Token Budget

| File | Read when | Max size |
| --- | --- | --- |
| `AGENT_README.md` | Session start | < 100 lines |
| `CONTEXT.md` | Session start | < 200 lines |
| `CURRENT_TASK.md` | Session start | < 80 lines |
| `MEMORY.md` | On demand | grows over time |

## User Commands

| User says | Agent does |
| --- | --- |
| "start session" / "let's continue" | Load README + CONTEXT + CURRENT_TASK, confirm state |
| "wrap up" / "end session" | Update CURRENT_TASK + append MEMORY + confirm done |
| "what's the context?" | Summarize CONTEXT + CURRENT_TASK in plain language |
| "log this decision: ..." | Append to MEMORY.md immediately |
| "reset task" | Clear CURRENT_TASK.md, ask user for new objective |