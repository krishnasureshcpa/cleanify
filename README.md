# Cleanify 🧹

A privacy-first macOS menu bar system cleaner that operates on **See Nothing, Know Everything** principle.

![macOS](https://img.shields.io/badge/macOS-13.0+-black?style=flat&logo=apple)
![Rust](https://img.shields.io/badge/Rust-1.79-blue?style=flat&logo=rust)
![React](https://img.shields.io/badge/React-19-black?style=flat&logo=react)
![Tauri](https://img.shields.io/badge/Tauri-1-black?style=flat&logo=tauri)

## Philosophy

Cleanify extracts powerful insights from metadata alone—file signatures, timestamps, EXIF data, video codec information—without reading file contents. Privacy-first, 100% local, zero cloud dependency.

## Features

- **Disk Analysis** — Monitor free/used space
- **Cache Scanner** — Find and clean cache files  
- **Log Cleaner** — Remove old log files
- **Trash Management** — View and empty .Trash
- **Downloads Manager** — Identify old downloads (90+ days)
- **Menu Bar App** — Lives in your menu bar for constant monitoring

## Privacy Architecture

- Zero content access by default
- Metadata-only analysis (size, dates, file signatures)
- 100% local, zero cloud
- Protected path validation prevents deleting system files

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19 + TypeScript + Vite |
| Backend | Rust (Tauri 1.x) |
| Styling | Tailwind CSS v4 + CSS Variables |
| Animation | Framer Motion 11 |
| State | Zustand + React Query |
| Fonts | Syne (display), DM Mono (data) |

## Quick Start

```bash
# Install dependencies
npm install

# Development
npm run tauri dev

# Production build
npm run tauri build
```

## Requirements

- **Rust 1.79 or earlier** (see BUILD_INSTRUCTIONS.md)
- macOS 13.0+
- Node.js 18+

## Commands Available

| Command | Description |
|---------|------------|
| `get_disk_info` | Disk space via df |
| `get_memory_info` | Memory via vm_stat |
| `scan_caches` | Find cache files |
| `scan_logs` | Find log files |
| `scan_trash` | Scan .Trash |
| `scan_downloads` | Find old downloads (90+ days) |
| `delete_files` | Delete with protection |
| `empty_trash` | Empty trash |
| `get_home_path` | User home directory |
| `get_downloads_path` | Downloads directory |

## Project Structure

```
cleanify/
├── src/                    # React frontend
│   ├── App.tsx            # Main component
│   ├── main.tsx           # Entry point
│   └── assets/           # Static assets
├── src-tauri/             # Rust backend
│   ├── src/
│   │   ├── lib.rs        # Commands
│   │   └── main.rs      # Entry
│   ├── Cargo.toml       # Dependencies
│   └── tauri.conf.json # Config
├── SPEC.md              # Full spec
├── IMPLEMENTATION_PLAN.md # Roadmap
└── BUILD_INSTRUCTIONS.md # Setup
```

## License

MIT