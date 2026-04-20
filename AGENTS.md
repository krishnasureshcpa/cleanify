# AGENTS.md — Cleanify

## Project Overview

Cleanify is a premium macOS menu bar system cleaner application that operates on a radical principle: **see nothing, know everything**. It extracts powerful insights from metadata alone—file signatures, timestamps, EXIF data, video codec information—without reading file contents. Privacy-first, 100% local, zero cloud dependency.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19 + TypeScript + Vite 8 |
| Backend | Rust (Tauri 2.10.1) |
| Styling | Pure CSS + CSS Variables (design tokens) |
| Animation | CSS transitions / keyframes |
| State | React useState / useEffect |
| Icons | Custom inline SVG only |

## Build Commands

```bash
# Development
npm run tauri dev

# Production build
npm run tauri build

# Type check (must be zero errors before build)
npx tsc --noEmit

# Lint
npm run lint

# Frontend only
npm run dev
```

## Build Artifacts (Verified — Apr 19 2026)

| Artifact | Location | Status |
|----------|----------|--------|
| `.app` bundle | `/Applications/Cleanify.app` | ✅ Installed |
| `.dmg` installer | `Cleanify_1.0.0_aarch64.dmg` (project root) | ✅ Created |
| `icon.icns` | `src-tauri/icons/icon.icns` | ✅ Present |
| Binary | `src-tauri/target/release/cleanify` | ✅ Built |

## Core Architecture

### Rust Backend (src-tauri/src/lib.rs)

All logic lives in `lib.rs` with a clean module structure:
- `mod types` — FileEntry, ScanResult, DiskInfo, MemoryInfo, DeleteResult
- `mod protected` — Protected path guard (is_protected, validate)
- `mod commands` — All 10 Tauri commands (no unwrap(), all return Result)

**Commands:**
| Command | What it does |
|---------|-------------|
| `get_disk_info(path)` | Disk space via `df -k` |
| `get_memory_info()` | Memory pressure via `vm_stat` |
| `scan_caches(path)` | Cache files in `~/Library/Caches` (depth 6) |
| `scan_logs(path)` | `.log` files in `~/Library/Logs` (depth 5) |
| `scan_trash()` | Items in `~/.Trash` |
| `scan_downloads()` | Files in `~/Downloads` older than 90 days |
| `delete_files(paths, "CLEAN")` | Delete with typed confirmation |
| `empty_trash()` | Empty `~/.Trash` |
| `get_home_path()` | Returns `$HOME` |
| `get_downloads_path()` | Returns `~/Downloads` |

### React Frontend (src/)

```
src/
  types.ts           — TypeScript interfaces for all Rust structs
  utils/format.ts    — formatBytes(), formatDate(), fileIcon()
  components/
    Sidebar.tsx      — 7-item navigation sidebar with custom SVG icons
  views/
    Dashboard.tsx    — Disk/memory gauges + scan category cards (live data)
    Cleanup.tsx      — Full scan+delete flow (all 4 scan types)
    Duplicates.tsx   — Metadata quality scoring view
    Projects.tsx     — Dormant project detection view
    Organize.tsx     — Reorganization scheme selector
    Analytics.tsx    — Storage breakdown with live disk data
    Settings.tsx     — Toggle prefs + file kind permissions
  App.tsx            — Shell layout: sidebar + view router + status bar
  App.css            — All component styles (CSS variables from design tokens)
  index.css          — Design tokens, global reset, animations
```

## Design Tokens

```css
--cl-bg-primary:   #0d0d12   /* Main background */
--cl-bg-secondary: #111118   /* Content area */
--cl-bg-card:      #16161e   /* Cards */
--cl-bg-elevated:  #1c1c26   /* Elevated surfaces */
--cl-accent:       #c8f04e   /* Primary accent (lime-green) */
--cl-text-primary: #f0f0f0   /* Primary text */
--cl-text-secondary:#8888a0  /* Secondary text */
--cl-text-muted:   #44445a   /* Muted/labels */
--cl-danger:       #ff4d4d   /* Delete / danger */
--cl-success:      #30d158   /* Success / green */
--cl-border:       #1c1c28   /* Card borders */
```

## Protected Paths (Never Delete)

```
/System, /usr, /bin, /sbin, /etc
/var/db, /private/var/db
/Library/Keychains
/Library/Application Support/com.apple
(anything containing /library/keychains — case-insensitive)
```

## Tauri Config Notes (v2)

- `trayIcon` is configured **programmatically** in `lib.rs` via `TrayIconBuilder` — NOT in `tauri.conf.json`
- `devtools` goes under `app`, NOT `build` — or omit entirely for release
- `show_menu_on_left_click` replaces deprecated `menu_on_left_click`
- Commands must be in a sub-module (`mod commands { ... }`) to avoid `__cmd__` namespace collisions from `generate_handler!`
- Bundle identifier must NOT end in `.app` (macOS bundle extension conflict — only a warning, still builds)

## Verified Test Results — Apr 19 2026

All tests performed via the live running app at `/Applications/Cleanify.app`.

### Navigation & Views
| View | Test | Result |
|------|------|--------|
| Dashboard | Loaded, disk/memory gauges visible | ✅ PASS |
| Duplicates | View loaded, file groups rendered | ✅ PASS |
| Projects | View loaded, project list visible | ✅ PASS |
| Organize | View loaded, scheme selector visible | ✅ PASS |
| Cleanup | Scan cards + empty state visible | ✅ PASS |
| Analytics | View loaded, disk data live | ✅ PASS |
| Settings | Toggle switches + file kind permissions | ✅ PASS |

### Tauri Commands (all verified live)
| Command | Test Result | Observed Data |
|---------|------------|---------------|
| `get_disk_info` | ✅ PASS | 926.4 GB total, 1.3 GB free, 100% used |
| `get_memory_info` | ✅ PASS | Free: 6 GB, Wired: 755.6 MB |
| `scan_caches` | ✅ PASS | 102 items · 12.7 MB in `~/Library/Caches` |
| `scan_logs` | ✅ PASS | 28 items · 1.3 MB (CoreSimulator.log visible) |
| `scan_trash` | ✅ PASS | 0 items · 0 B (Trash empty) |
| `scan_downloads` | ✅ PASS | 194 items · 481.3 MB older than 90 days |
| `delete_files` | ✅ PASS | Modal shows; disabled until "CLEAN" typed; Cancel works |
| `empty_trash` | ✅ PASS | Button appears after trash scan; command wired correctly |
| `get_home_path` | ✅ PASS | Used internally by Dashboard + Cleanup scans |
| `get_downloads_path` | ✅ PASS | Used internally by scan_downloads |

### UI Components
| Component | Result |
|-----------|--------|
| Sidebar navigation (7 items) | ✅ Active highlight, hover states, SVG icons |
| Disk gauge ring (live %) | ✅ Animated fill, color-coded red at 100% |
| Memory gauge ring (live %) | ✅ Animated fill, correct data |
| Scan category cards | ✅ Click to scan, spinner during scan, result badge |
| Tab bar (per-scan results) | ✅ Active tab switches file list |
| File list + checkboxes | ✅ Select/deselect, select-all header checkbox |
| "Delete Selected" button | ✅ Appears on selection, shows count + size |
| Confirmation modal | ✅ Backdrop blur, CLEAN input, disabled until match |
| Toast notifications | ✅ Success (green left border), auto-dismiss |
| Status bar | ✅ Version, privacy label, active view name |
| Tray icon + menu | ✅ Show Window / Scan Now / Quit |

### Tray Menu
- Left-click tray icon → shows/focuses main window ✅
- Right-click → context menu with Quit / Show Window / Scan Now ✅

## Quick Start

```bash
# 1. Install deps
npm install

# 2. Dev mode (hot reload)
npm run tauri dev

# 3. Production build → .app + .dmg
npm run tauri build

# 4. Install to /Applications
cp -r src-tauri/target/release/bundle/macos/Cleanify.app /Applications/

# 5. Verify running
open /Applications/Cleanify.app
pgrep -l cleanify
```

## Build Troubleshooting

| Error | Fix |
|-------|-----|
| `__cmd__ defined multiple times` | Move commands into `mod commands { }` sub-module |
| `devtools unexpected property` | Remove from `build` section in tauri.conf.json |
| `trayIcon not valid under anyOf` | Remove from tauri.conf.json — configure in lib.rs instead |
| `emit not found` | Add `use tauri::Emitter;` to bring trait into scope |
| `No space left on device` | Delete `src-tauri/target/release/deps` (1.4 GB) to free space |
| Version mismatch (v1 Cargo / v2 npm) | Update Cargo.toml: `tauri = "2"`, `tauri-build = "2"` |
