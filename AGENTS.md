# AGENTS.md — Cleanify

## Project Overview

Cleanify is a premium macOS menu bar system cleaner application that operates on a radical principle: **see nothing, know everything**. It extracts powerful insights from metadata alone—file signatures, timestamps, EXIF data, video codec information—without reading file contents. Privacy-first, 100% local, zero cloud dependency.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19 + TypeScript + Vite |
| Backend | Rust (Tauri 2) |
| Styling | Tailwind CSS v4 + CSS Variables |
| Animation | Framer Motion 11 |
| 3D | Three.js (800-particle ambient) |
| State | Zustand + React Query |
| Storage | PouchDB |
| Fonts | Syne (display) + DM Mono (data) |

## Build Commands

```bash
# Development
npm run tauri dev

# Production build
npm run tauri build

# Type check
npx tsc --noEmit

# Lint
npm run lint

# Frontend only
npm run dev
```

## Core Architecture

### Rust Backend (src-tauri/)
- `commands/scan.rs` — File scanning (caches, logs, trash, duplicates, leftovers)
- `commands/disk.rs` — Disk info via statvfs()
- `commands/memory.rs` — Memory pressure via vm_stat
- `commands/delete.rs` — File deletion with protected path guard
- `commands/history.rs` — Scan history persistence
- `models.rs` — Shared structs (FileEntry, ScanResult, etc.)
- `error.rs` — CleanifyError enum
- `protected.rs` — Protected path validation

### React Frontend (src/)
- `views/` — 6 views: Dashboard, Scanner, Results, Scheduler, History, Settings
- `components/` — UI components with Framer Motion animations
- `store/` — Zustand stores (appStore, scanStore)
- `hooks/` — React Query hooks (useDiskInfo, useScan, useHistory, useScheduler)
- `lib/` — Tauri IPC wrappers, PouchDB setup, formatters

## Coding Conventions

### Rust
- No unwrap() in production code — use Result handling
- All commands return `Result<T, CleanifyError>`
- Protected paths validated before any delete operation
- Unit tests for path validation

### TypeScript/React
- Strict TypeScript — zero type errors
- Spring physics for all animations (stiffness: 320, damping: 28)
- Custom SVG icons only — no icon libraries
- CSS variables for theming (light/dark mode)

## Quality Standards

- TypeScript strict mode: `npx tsc --noEmit`
- All Tauri commands: typed Results, no panic unwraps
- Protected path validation: before every delete
- Confirmation: typed "CLEAN" required for deletion
- Animations: spring physics only (no linear/ease)
- Error states: all surface in UI, no silent failures

## Design Tokens

```css
--cl-bg-primary: #0d0d12 (dark) / #f7f6f3 (light)
--cl-accent: #c8f04e
--cl-text-primary: #f0f0f0 (dark) / #0f0f0f (light)
--cl-danger: #ff4d4d
```

## Key Files

| File | Purpose |
|------|---------|
| `SPEC.md` | Full application specification |
| `IMPLEMENTATION_PLAN.md` | Detailed build plan |
| `src-tauri/tauri.conf.json` | Tauri configuration |
| `src/styles/globals.css` | Design tokens |
| `src/components/Titlebar.tsx` | Custom titlebar |

## Protected Paths (Never Delete)

- `/System`, `/usr`, `/bin`, `/sbin`, `/etc`, `/var/db`
- `~/Library/Keychains`
- `~/Library/Application Support/com.apple.*`

## Quick Start

1. `npm install` — Install dependencies
2. `npm run tauri dev` — Start development
3. `npm run tauri build` — Build DMG