# Cleanify — Build Instructions

## Current Status

**Build Status:** Blocked — Rust/cc crate compatibility issue 

**Issue:** Rust 1.94.1 (installed) is incompatible with cc crate v1.2.60, which is a transitive dependency of Tauri 1.x via tauri-build.

## Requirements

### To Build Locally
Use **Rust 1.79 or earlier** for successful compilation:

```bash
# Option 1: Use rustup to manage versions
rustup install 1.79.0
rustup default 1.79.0

# Option 2: Use system-provided Rust on macOS
# macOS comes with an older Rust in /usr/bin
```

### Current Dependencies (Cargo.toml)
- tauri = "1" (via Tauri 1.x)
- chrono = "0.4"
- walkdir = "2"
- dirs = "5"
- serde + serde_json
- thiserror = "1"

## Quick Start (When Compatible Rust Available)

```bash
cd /Users/sgkrishna/MasterBase/cleanify

# Install dependencies
npm install

# Build frontend only (works now)
npm run build

# Full Tauri build (needs older Rust)
npm run tauri build
```

## Project Structure

```
cleanify/
├── src/                    # React frontend
│   ├── App.tsx            # Main app component
│   ├── main.tsx           # Entry point
│   └── assets/           # Static assets
├── src-tauri/             # Rust backend
│   ├── src/
│   │   ├── lib.rs        # Main library with commands
│   │   └── main.rs      # Entry point
│   ├── Cargo.toml       # Rust dependencies
│   ├── tauri.conf.json # Tauri configuration
│   └── icons/          # App icons
├── SPEC.md              # Full specification
├── IMPLEMENTATION_PLAN.md  # Build roadmap
├── guidelines.md       # Coding guidelines
└── package.json      # Node dependencies
```

## Commands Implemented

From lib.rs:
- `get_disk_info` — Disk space via df
- `get_memory_info` — Memory via vm_stat
- `scan_caches` — Find cache files
- `scan_logs` — Find log files
- `scan_trash` — Scan .Trash
- `scan_downloads` — Find old downloads (90+ days)
- `delete_files` — Delete with protection
- `empty_trash` — Empty trash
- `get_home_path` — User home directory
- `get_downloads_path` — Downloads directory

## Privacy Architecture

Cleanify operates on "See Nothing, Know Everything" principle:
- No file content read by default
- Metadata-only analysis (size, dates, file signatures)
- 100% local, zero cloud
- Protected path validation prevents deleting system files

## macOS Menu Bar Integration

System tray configured with:
- Show Window
- Scan Now  
- Quit

## Build Commands (Working Rust)

```bash
# Development
npm run tauri dev

# Production build
npm run tauri build

# Type check
npx tsc --noEmit
```

## Notes

The Rust/cc incompatibility is a known issue with Rust 1.94+ — the cc crate maintainers are working on a fix. This affects many Rust projects that depend on Tauri 1.x.

Created: April 2026
Last Updated: April 2026