# Decision Log

---

## 2026-04-17 — Initial Setup
**Decision:** Use Tauri 2 as primary build over SwiftUI
**Reason:** Tauri 2 matches explicit BUILD PROMPT specification, enables cross-platform potential, modern toolchain with React 19
**Alternatives rejected:** SwiftUI (pure macOS native, better App Store integration but limits cross-platform)

---

## 2026-04-17 — Project Infrastructure
**Decision:** Create AGENTS.md + .agents/ directory before any code
**Reason:** Follow init-project skill protocol for proper agent infrastructure
**Alternatives rejected:** Starting code immediately without agent context setup

---

## 2026-04-17 — Animation Strategy
**Decision:** Spring physics for all animations (stiffness: 320, damping: 28)
**Reason:** Per BUILD PROMPT specification - premium feel, no linear/ease timing
**Alternatives rejected:** Linear easing, CSS transitions without spring physics