# Cleanify — Implementation Plan
## Overview
- **Project:** Cleanify (macOS Menu Bar Cleaner App)
- **Stack:** Tauri 2 + React 19 + TypeScript + Rust
- **Privacy:** 100% Local, Zero Cloud
## Phase Structure
### Phase 1: Rust Backend (7 tasks)
1.1 Project Init → 1.2 Models+Error → 1.3 Protected Paths → 1.4 Disk+Memory → 1.5 Scan Commands → 1.6 Delete Commands → 1.7 History Commands
### Phase 2: Frontend Shell (4 tasks)
2.1 Design System → 2.2 Titlebar → 2.3 Sidebar → 2.4 App Router
### Phase 3: State + IPC (4 tasks)
3.1 Tauri IPC → 3.2 Zustand Stores → 3.3 React Query → 3.4 PouchDB
### Phase 4: Components (4 tasks)
4.1 Base (ToggleSwitch, MetricCard) → 4.2 Display (DiskRing, Ticker) → 4.3 Results (FileResultRow, ConfirmModal) → 4.4 Advanced (ThreeBackground, TrendChart)
### Phase 5: Views (6 tasks)
5.1 Dashboard → 5.2 Scanner → 5.3 Results → 5.4 Scheduler → 5.5 History → 5.6 Settings
### Phase 6: Animation Pass (5 tasks)
6.1 View Transitions → 6.2 Counters → 6.3 Cards → 6.4 Modals → 6.5 Staggered
### Phase 7: Polish + QA (3 tasks)
7.1 Quality Gates → 7.2 Build → 7.3 Test
## Skills to Use
- `swift-expert` (not applicable - using Rust)
- `react-expert`, `typescript-pro`, `frontend-ui-engineering`
- `test-driven-development`, `incremental-implementation`
- `code-review-and-quality`, `security-and-hardening`
## Design Tokens
--cl-bg-primary: #0d0d12 (dark) / #f7f6f3 (light)
--cl-accent: #c8f04e
--cl-text-primary: #f0f0f0 (dark) / #0f0f0f (light)
## Quality Gates
- [ ] TypeScript strict — zero errors
- [ ] All Tauri commands return typed Results
- [ ] Protected path validation works
- [ ] Dark + Light mode functional
- [ ] App launches in < 2s
- [ ] Scan completes in < 8s
## Next Steps
1. Initialize Tauri 2 project
2. Create Rust backend models
3. Build frontend shell
4. Implement all 6 views
5. Add animations
6. Run quality gates
