## Agent Rules (Hard DO / DON'T)

- DO: Update `CURRENT_TASK.md` before session end
- DO: *(Optional)* Check `~/.agents/` or `save_memory` at session start for global preferences — skip silently if inaccessible
- DO: *(Optional)* Sync learned personal facts to global memory via `save_memory` or `~/.agents/` if accessible
- DO: Check MCP memory at session start — if `search_nodes`, `create_entities`, and `add_observations` are all available, call `read_graph()` and load category entities (`UserPreferences`, `CodingStyle`, `ToolPreferences`) plus the project entity matching the repo name
- DO: At session end, persist new cross-project facts to MCP. Use `search_nodes` to check for existing observations before adding new ones. Use category entities for user-wide facts and a project entity (named after repo) for project-scoped facts
- DON'T: Commit without user confirmation
- DON'T: Use unwrap() in Rust code — always use Result handling
- DON'T: Skip protected path validation before any delete operation

## Project Context (Internal)

**Cleanify Stack:**
- Tauri 2 (Rust backend) + React 19 + TypeScript + Vite
- Tailwind CSS v4 with CSS variables for theming
- Framer Motion 11 with spring physics (stiffness: 320, damping: 28)
- Three.js for 800-particle ambient layer
- Zustand (global state) + React Query (async)
- PouchDB (local persistence)

**Privacy Architecture:**
- Metadata-only processing (no file content access)
- No network entitlements
- Protected paths: /System, /usr, /bin, /sbin, /etc, /var/db, ~/Library/Keychains

**Animation Requirements:**
- Spring physics only — no linear/ease timing
- stiffness: 320, damping: 28 for UI interactions
- stiffness: 260, damping: 30, mass: 0.9 for page transitions
- stiffness: 400, damping: 40 for counter reveals

**Rust Backend Patterns:**
- All commands return `Result<T, CleanifyError>`
- CleanifyError: { code: String, message: String, recoverable: bool }
- Protected path validation before every delete
- Models: FileEntry, ScanResult, DuplicateGroup, DiskInfo, MemoryInfo, HistoryEntry

**Frontend Patterns:**
- Strict TypeScript — zero type errors
- Custom SVG icons only (no icon libraries)
- Dark/Light mode via CSS variables
- AnimatePresence for view transitions with layoutId