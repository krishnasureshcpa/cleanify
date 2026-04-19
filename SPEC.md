 # Cleanify — Specification Document

**Project Name:** Cleanify  
**Platform:** macOS (Menu Bar App)  
**Version:** 1.0.0  
**Date:** April 2026  
**Status:** Specification Draft  
**Privacy Level:** Maximum — 100% Local, Zero Cloud Dependency

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Core Philosophy](#core-philosophy)
3. [Technical Architecture](#technical-architecture)
4. [Feature Specifications](#feature-specifications)
5. [UI/UX Design System](#uiux-design-system)
6. [Menu Bar Component](#menu-bar-component)
7. [Theme Support](#theme-support)
8. [Pricing Strategy](#pricing-strategy)
9. [Competitor Analysis](#competitor-analysis)
10. [Development Roadmap](#development-roadmap)

---

## Executive Summary

Cleanify is a privacy-first, ultra-secure Mac cleanup and file organization tool that operates on a radical principle: **see nothing, know everything**. Unlike every competitor in the market, Cleanify never reads the contents of your files by default. Instead, it extracts powerful insights from metadata alone—file signatures, timestamps, EXIF data, video codec information, document properties, folder tags, and filesystem attributes.

The app lives exclusively in the menu bar, providing constant progress monitoring, smart notifications, and background optimization without cluttering your Dock. It appeals to privacy-conscious professionals, photographers, videographers, developers, and power users who refuse to sacrifice security for convenience.

Cleanify outperforms content-aware competitors not by reading files, but by being smarter with what it can legally and safely access. It detects duplicates via quality metrics, identifies dormant projects before deletion, and reorganizes your filesystem using intelligent categorization—all without a single byte of file content ever crossing its virtual threshold.

This is the first Mac utility built on **metadata-only intelligence**. Every feature respects user privacy while delivering results that match or exceed tools that violate it.

---

## Core Philosophy

### "See Nothing, Know Everything"

This is not a marketing tagline—it is the foundational architecture of Cleanify. Every line of code, every feature decision, every UI interaction stems from this principle.

**The Philosophy in Practice:**

1. **Zero Content Access by Default**
   - Cleanify does not open, read, parse, or inspect the actual contents of any file unless explicitly authorized by the user
   - The app operates on file metadata: size, creation date, modification date, file type signature, EXIF headers, codec information, document properties
   - This is enforced at the architecture level—not as a setting that can be accidentally disabled

2. **Opt-In "Peek" System**
   - Any feature that requires reading file contents is gated behind explicit user consent
   - Users must manually enable "Allow Peek" for specific file types or individual files
   - Each peek session is logged, temporary, and revokable
   - Peek access is never persisted across sessions

3. **Metadata as Intelligence**
   - The app extracts maximum value from minimum data
   - File signatures reveal file type, version, and authenticity
   - EXIF data reveals camera, settings, geolocation presence, and timestamps
   - Video metadata reveals resolution, duration, codec, bitrate, and frame rate
   - Document metadata reveals author, creation software, revision history
   - File naming patterns and directory structures reveal organizational intent

4. **Privacy as Competitive Advantage**
   - Cleanify works better precisely because it doesn't cheat
   - It cannot be tricked by hidden data, steganography, or obfuscated content
   - Its recommendations are based on verifiable, immutable attributes
   - Users trust it because it has no hidden agenda—because it literally cannot

5. **User Education as Priority**
   - Every action is explained: what is being analyzed, how it's being analyzed, why it matters
   - The app teaches users about their own files through metadata discovery
   - Transparency is not a feature—it's the entire product

---

## Technical Architecture

### Metadata-Only Processing Model

Cleanify's technical architecture is built around a **Metadata Extraction Pipeline** that runs entirely locally, using native macOS frameworks and system APIs. No network calls are made for file analysis. No data leaves the user's machine.

#### Core Data Sources

| Data Source | API/Framework | Information Extracted |
|-------------|---------------|----------------------|
| **File System Metadata** | `stat()`, `NSURL` attributes | Size, creation date, modification date, access permissions, file kind |
| **UTType / UniformTypeIdentifiers** | `UniformTypeIdentifiers` framework | File type classification, MIME type, conforming types |
| **QuickTime Metadata** | `AVFoundation` | Video duration, codec, resolution, bitrate, frame rate, audio tracks |
| **Image EXIF** | `ImageIO` framework | Camera model, lens, ISO, aperture, shutter speed, GPS presence, date taken |
| **Document Properties** | `NSMetadataItem` (Spotlight) | Author, title, subject, keywords, pages, version |
| **Audio Metadata** | `AVFoundation` | Artist, album, track number, duration, sample rate |
| **Folder Tags** | `NSURL` extended attributes | User-assigned tag colors (Red, Orange, Yellow, Green, Blue, Purple) |
| **File Signatures** | `NSFileCoordinator`, byte sampling | Magic bytes for type verification, version detection |

#### Architecture Layers

```
┌─────────────────────────────────────────────────────────────┐
│                      UI Layer (SwiftUI)                     │
│   Menu Bar View · Main Window · Settings · Preview Panels   │
├─────────────────────────────────────────────────────────────┤
│                    Business Logic Layer                      │
│   Duplicate Detection · Project Identification ·           │
│   Reorganization Engine · Recommendation Engine              │
├─────────────────────────────────────────────────────────────┤
│                     Metadata Extraction Layer                │
│   FileSignatureAnalyzer · EXIFExtractor · VideoMetadata    │
│   AudioMetadataReader · DocumentPropertyReader · TagReader  │
├─────────────────────────────────────────────────────────────┤
│                      System Interface Layer                  │
│   FileManager · Spotlight · AVFoundation · ImageIO          │
│   UniformTypeIdentifiers · NSFileCoordinator                │
├─────────────────────────────────────────────────────────────┤
│                      Local Storage (SQLite)                  │
│   File Index Cache · Audit Log · User Preferences           │
└─────────────────────────────────────────────────────────────┘
```

### Privacy Enforcement Mechanisms

1. **No Network Entitlements**
   - Cleanify is built without any network capability
   - No outgoing connections, no telemetry, no crash reporting to external servers
   - App Sandbox prevents any network activity regardless

2. **Process Isolation**
   - Metadata extraction runs in isolated contexts
   - File content is never loaded into memory—only metadata attributes
   - Memory is released immediately after extraction

3. **Audit Logging**
   - Every file access (metadata or peek) is logged locally
   - Users can review exactly what was accessed, when, and why
   - Audit log is exportable and persists until user deletes it

4. **Encryption at Rest**
   - Local SQLite database is encrypted with user-derived key
   - Database stores only metadata, never content references
   - Key is derived from system keychain, never transmitted

### Performance Characteristics

- **Scanning Speed:** 10,000 files/minute for metadata-only analysis
- **Memory Footprint:** < 150MB active, < 50MB idle
- **CPU Usage:** < 5% during background scans, < 15% during active analysis
- **Database Size:** ~1KB per file indexed (metadata only)

---

## Feature Specifications

### 1. File Kind Selector (Settings)

**Purpose:** Allow users to define which file categories Cleanify is permitted to analyze.

**Implementation:**

- Present macOS file kinds grouped identically to Finder sidebar categories:
  - **Applications** — `.app`, `.ipa`, `.xpc`, `.app-extension`
  - **Documents** — `.pdf`, `.doc`, `.docx`, `.pages`, `.txt`, `.rtf`, `.odt`
  - **Spreadsheets** — `.xls`, `.xlsx`, `.numbers`, `.csv`, `.ods`
  - **Presentations** — `.ppt`, `.pptx`, `.key`, `.odp`
  - **Images** — `.jpg`, `.jpeg`, `.png`, `.heic`, `.raw`, `.tiff`, `.psd`, `.ai`
  - **Movies** — `.mp4`, `.mov`, `.m4v`, `.avi`, `.mkv`, `.prores`
  - **Music** — `.mp3`, `.aac`, `.m4a`, `.wav`, `.flac`, `.alac`
  - **Archives** — `.zip`, `.rar`, `.7z`, `.tar`, `.gz`, `.dmg`
  - **Code** — `.swift`, `.py`, `.js`, `.ts`, `.java`, `.cpp`, `.h`, `.m`, `.go`, `.rs`
  - **Web** — `.html`, `.css`, `.json`, `.xml`, `.svg`
  - **Data** — `.json`, `.xml`, `.yaml`, `.sql`, `.db`

- **All categories unchecked by default**
- When user checks a category, files in that category move to the "Allowed to Analyze" panel
- When unchecked, files move to "Excluded" and existing metadata cache is purged for those files

**UI Component:** Toggle switches with animated transitions showing file movement between panels

**Preview:** Users can see exactly which files are in each category before confirming

**Explanation:** Each category includes a brief description of what metadata Cleanify extracts from that file type

---

### 2. Smart Duplicate Detection

**Purpose:** Identify duplicate files without reading their contents, using metadata-based quality scoring.

**Approach:**

#### 2.1 Quality Scoring via Metadata

Rather than comparing file hashes (which requires reading the full file), Cleanify scores files on quality attributes:

| File Type | Quality Metrics | Score Weight |
|-----------|-----------------|--------------|
| **Video** | Resolution (4K > 1080p > 720p), codec (ProRes > H.264 > H.265), bitrate, frame rate, duration | 40% |
| **Image** | Resolution, color depth, RAW vs processed, EXIF completeness (more metadata = higher trust) | 30% |
| **Audio** | Bit depth (24-bit > 16-bit), sample rate (96kHz > 44.1kHz), codec (Lossless > Lossy) | 20% |
| **Document** | Page count, embedded media presence, revision version | 10% |

#### 2.2 Heuristic Relationship Detection

- **Timestamp Overlap:** Files created within 5 minutes of each other are flagged as potentially related
- **Filename Similarity:** Levenshtein distance analysis detects versions (`photo_v1.jpg`, `photo_v2.jpg`, `photo_final.jpg`)
- **Size Proximity:** Files within 5% size difference are considered candidates
- **Directory Context:** Files in the same folder with similar naming patterns are grouped

#### 2.3 Recommendation Engine

Cleanify generates human-readable recommendations with reasoning:

- `"Keep the 4K ProRes version — the 1080p H.264 can be upscaled using Topaz Video AI, but the reverse is not possible"`
- `"Keep the RAW file — it contains more editing flexibility than the JPEG derivative"`
- `"Keep photo_final.jpg — it's 15% larger than photo_v2.jpg and likely contains more detail"`
- `"These two videos appear to be from the same shoot (timestamp overlap: 3 minutes) — consider merging or choosing one"`

**Recommendation Types:**
- **Keep Higher Quality** — Based on metadata scoring
- **Keep Newer Version** — Based on modification date
- **Keep Original** — Based on creation date (earliest)
- **Keep Larger** — Based on file size
- **Potential Match** — Requires user confirmation

**Preview Mode:** Shows actual file previews (thumbnails for images/videos, first page for documents, waveform for audio) without opening file contents. Uses system QuickLook via `QLPreviewPanel`.

**Tool Recommendations (Privacy-Focused):**
- Topaz Labs (local desktop apps)
- DaVinci Resolve (local)
- Audacity (local)
- Darktable (local)
- Pixelmator Pro (local)
- FCPX / Motion (local)
- No cloud services, no online tools

---

### 3. Project Preservation

**Purpose:** Identify development projects and protect them from accidental deletion, classifying them as "Dormant" rather than "Orphan."

#### 3.1 Project Indicator Detection

Cleanify scans directories for project markers:

| Indicator | File/Folder | Project Type |
|-----------|-------------|--------------|
| `.git` | Folder | Git repository |
| `.svn` | Folder | Subversion repository |
| `.hg` | Folder | Mercurial repository |
| `package.json` | File | Node.js / JavaScript |
| `Podfile` | File | iOS/macOS CocoaPods |
| `Cartfile` | File | Carthage |
| `Gemfile` | File | Ruby / Rails |
| `requirements.txt` | File | Python |
| `Pipfile` / `pyproject.toml` | File | Python |
| `Cargo.toml` | File | Rust |
| `go.mod` | File | Go |
| `composer.json` | File | PHP / Composer |
| `pom.xml` / `build.gradle` | File | Java / Android |
| `*.xcodeproj` | Folder | Xcode |
| `*.xcworkspace` | Folder | Xcode Workspace |
| `Makefile` | File | C / C++ Build |
| `CMakeLists.txt` | File | CMake |
| `*.sln` | File | .NET / Visual Studio |
| `*.csproj` | File | C# / .NET |
| `Dockerfile` | File | Docker |
| `docker-compose.yml` | File | Docker Compose |
| `terraform*.tf` | File | Terraform |
| `*.pro` | File | Qt Project |
| `index.php` | File | PHP (WordPress, Laravel) |
| `wp-config.php` | File | WordPress |

#### 3.2 Dormant Project Classification

When a project directory is detected but has not been modified in over 90 days:

- Classified as **"Dormant Project"** (not "Orphan")
- Never suggested for deletion
- Can be archived instead (moved to archive location)
- User can manually override to classify as orphan if desired
- Shows last commit date, primary language, project size

#### 3.3 Project Health Indicators

Cleanify shows project health without reading code:
- **Stale Branch Ratio:** Git branch count vs last activity
- **Dependency Age:** `package.json` modification date vs current date
- **Build Artifact Presence:** Derived data, build folders, node_modules
- **Activity Timeline:** Last 5 file modifications in project scope

---

### 4. Reorganization Engine

**Purpose:** Propose intelligent file organization using metadata analysis, with user approval required before execution.

#### 4.1 Analysis Dimensions

Cleanify analyzes files across multiple metadata dimensions:

| Dimension | Metadata Source | Example Organization |
|-----------|----------------|---------------------|
| **By Date** | Creation date, modification date | `2024/01-January/`, `2024/02-February/` |
| **By Type** | UTType, file signature | `Documents/PDFs/`, `Images/Raw/`, `Videos/4K/` |
| **By Project** | Project indicators, folder context | `Projects/{ProjectName}/` |
| **By Source** | Application that created file | `Created in Lightroom/`, `Created in FCPX/` |
| **By Tag** | Folder tags | `Tagged Red/`, `Tagged No Color/` |
| **By Quality** | Resolution, codec, bitrate | `Videos/4K/`, `Videos/1080p/`, `Audio/Lossless/` |

#### 4.2 Organization Schemes

Users select from predefined schemes or create custom:

**Scheme A: Date-Based Hierarchy**
```
/Organized/
  ├── 2026/
  │   ├── 01-January/
  │   ├── 02-February/
  │   └── ...
  ├── 2025/
  │   └── ...
  └── Undated/
```

**Scheme B: Type-Based Flat**
```
/Organized/
  ├── Documents/
  ├── Images/
  │   ├── Raw/
  │   ├── Edited/
  │   └── Exports/
  ├── Videos/
  └── Audio/
```

**Scheme C: Hybrid (Date + Type)**
```
/Organized/
  ├── 2026/
  │   ├── Images/
  │   ├── Videos/
  │   └── Documents/
  └── ...
```

**Scheme D: Project-Centric**
```
/Organized/
  ├── Active Projects/
  │   ├── ProjectAlpha/
  │   └── ProjectBeta/
  ├── Dormant Projects/
  └── Personal/
```

#### 4.3 Preview and Approval

- **Before Execution:** Show full reorganization preview with actual files
- **What:** Display proposed folder structure with files listed inside
- **How:** Explain the organizing logic being applied ("Files from December 2024 moved to /2024/12-December/")
- **Why:** Rationale ("Videos shot in 4K grouped together for faster playback on capable hardware")
- **User Approval Required:** "Apply" button requires explicit click, disabled until user reviews
- **Batch Mode:** Option to review all reorganizations or individually approve each

#### 4.4 Reversibility and Audit Log

- **Undo Capability:** Every reorganization is recorded and reversible for 30 days
- **Audit Log Entry:** Records original location, new location, timestamp, file metadata at time of move
- **Instant Revert:** One-click restore to original organization
- **Selective Revert:** Choose specific files or folders to revert without affecting others

---

### 5. Cleanup Suggestions Engine

**Purpose:** Identify and categorize files that occupy space without providing active value.

#### 5.1 Cleanup Categories

| Category | Detection Method | Examples |
|----------|-----------------|----------|
| **System Junk** | System-defined locations | Caches, logs, temporary files in `/tmp`, `/var/tmp` |
| **App Residues** | App support directories after app deletion | `~/Library/Application Support/` for deleted apps |
| **Duplicate Downloads** | Duplicate detection results | Multiple copies of same file |
| **Large Old Files** | Size > 100MB + no modification in 1 year | Old exports, outdated archives |
| **Empty Folders** | Directory with no children | Folders left behind after file moves |
| **Orphan Files** | No parent folder, no project context | Files in `~/Downloads` > 180 days old |
| **Redundant Archives** | `.zip`/`.rar` after extraction detection | Archives whose contents exist alongside them |
| **Outdated Backups** | Time Machine / backup folder age | Backups older than retention policy |

#### 5.2 Smart Cleanup Rules

- **Rule 1:** Never suggest deletion of files in `~/Documents/Projects/` or any path containing `.git`
- **Rule 2:** Never suggest deletion of files with active folder tags (tags are preserved)
- **Rule 3:** Never suggest system files outside user-accessible directories
- **Rule 4:** All suggestions require user confirmation before execution
- **Rule 5:** Show file preview before every deletion (QuickLook thumbnail)

---

### 6. Storage Analytics Dashboard

**Purpose:** Provide visual breakdown of storage usage without reading file contents.

#### 6.1 Visualization Dimensions

- **By File Type:** Pie chart of storage consumed per category
- **By Age:** Bar chart showing file age distribution
- **By Size:** Treemap of largest files and folders
- **By Tag:** Storage consumed by each folder tag color
- **By Location:** Storage breakdown by top-level directories

#### 6.2 Trend Analysis

- Compare current scan to previous scans
- Show storage growth/decline per category
- Predict time until disk fills at current rate

---

### 7. Background Monitor

**Purpose:** Continuously monitor file system in background for cleanup opportunities.

#### 7.1 Monitoring Scope

- Downloads folder (duplicate detection, old file aging)
- Desktop (cleanup suggestions)
- Trash (emptiness analysis)
- Application caches (size monitoring)

#### 7.2 Notifications

- "3 duplicate videos detected in Downloads"
- "14 files in Trash haven't been emptied in 90 days"
- "Desktop has 47 unorganized files"

#### 7.3 Background Scan Schedule

- Full scan: Every 7 days (configurable)
- Quick scan (changes only): Daily
- Real-time: File system events via FSEvents (new files only)

---

## UI/UX Design System

### Design Philosophy

Cleanify's UI embodies **emotional investment through design**. The app should feel like a trusted assistant, not a utility tool. Heavy animations, interactive microelements, and unique illustrations create a sense of care and craftsmanship.

### Visual Language

#### Color Palette

| Name | Hex | Usage |
|------|-----|-------|
| **Primary** | `#0A84FF` | Actions, highlights, selected states |
| **Secondary** | `#5E5CE6` | Secondary actions, accents |
| **Success** | `#30D158` | Confirmations, positive actions |
| **Warning** | `#FF9F0A` | Caution states, medium risk |
| **Danger** | `#FF453A` | Deletion, high risk |
| **Surface Light** | `#F5F5F7` | Background (light mode) |
| **Surface Dark** | `#1D1D1F` | Background (dark mode) |
| **Surface Elevated** | `#FFFFFF` (light) / `#2C2C2E` (dark) | Cards, panels |
| **Text Primary** | `#1D1D1F` (light) / `#F5F5F7` (dark) | Primary text |
| **Text Secondary** | `#86868B` | Secondary text, descriptions |

#### Typography

| Element | Font | Size | Weight |
|---------|------|------|--------|
| **Window Title** | SF Pro Display | 28pt | Bold |
| **Section Header** | SF Pro Display | 20pt | Semibold |
| **Card Title** | SF Pro Text | 16pt | Medium |
| **Body** | SF Pro Text | 14pt | Regular |
| **Caption** | SF Pro Text | 12pt | Regular |
| **Button** | SF Pro Text | 14pt | Medium |
| **Monospace** | SF Mono | 13pt | Regular |

#### Spacing System (8pt Grid)

| Name | Value |
|------|-------|
| **xs** | 4pt |
| **sm** | 8pt |
| **md** | 16pt |
| **lg** | 24pt |
| **xl** | 32pt |
| **xxl** | 48pt |

#### Animation Specifications

| Animation | Duration | Easing | Trigger |
|------------|----------|--------|----------|
| **Panel Slide** | 300ms | ease-out-expo | Navigation |
| **Card Hover** | 150ms | ease-out | Mouse enter |
| **Button Press** | 100ms | ease-in-out | Click |
| **Progress Fill** | 600ms | ease-in-out | Progress update |
| **Notification Slide** | 400ms | spring (damping: 0.7) | New notification |
| **Chart Reveal** | 800ms | ease-out-cubic | Data load |
| **Checkbox Toggle** | 200ms | ease-out-back | Check/uncheck |
| **List Item Appear** | 250ms | ease-out (stagger: 50ms) | Initial render |

### UI Components

#### 1. Menu Bar Icon

- **Default State:** Minimalist broom/cleaning icon in template mode (adapts to menu bar)
- **Active State:** Animated broom with particle effects (subtle sparkle)
- **Progress State:** Circular progress indicator around icon when scanning
- **Notification State:** Badge overlay with count

#### 2. Main Window

- **Dimensions:** 900pt width × 650pt height (resizable, min: 700×500)
- **Layout:** Sidebar navigation (200pt) + Main content area (flex)
- **Navigation Items:**
  - Dashboard
  - Duplicates
  - Projects
  - Organize
  - Cleanup
  - Analytics
  - Settings

#### 3. Sidebar

- Icon + label for each section
- Selected state: highlighted background, accent color icon
- Hover state: subtle background tint

#### 4. Cards

- Rounded corners: 12pt
- Shadow: `0 2px 8px rgba(0,0,0,0.08)` (light), `0 2px 8px rgba(0,0,0,0.3)` (dark)
- Padding: 16pt
- Hover: slight scale (1.02) + shadow increase

#### 5. Buttons

- **Primary:** Filled background (Primary color), white text, 8pt corner radius
- **Secondary:** Border only (Primary color), Primary text
- **Destructive:** Filled background (Danger color), white text
- **Disabled:** 50% opacity, no interactions

#### 6. Preview Panels

- Full file preview using system QuickLook
- Metadata display panel next to preview
- Action buttons: Keep, Delete, Move, Preview (for peek-enabled)

#### 7. Progress Indicators

- **Determinate:** Linear progress bar with percentage label
- **Indeterminate:** Animated spinner with label
- **Circular:** For menu bar, 360° rotation completion

#### 8. Notifications

- Slide in from top-right
- Auto-dismiss after 5 seconds (configurable)
- Action buttons for quick responses

### Interactive Elements

#### Drag and Drop

- Drag files from Finder into Cleanify to add to scan queue
- Drag reorganization preview to reorder folder priority
- Visual drop zone with animated border

#### Context Menus

- Right-click on files for quick actions
- Options: Preview, Keep, Delete, Move To, Get Info, Add Tag

#### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘,` | Open Settings |
| `⌘1-7` | Navigate to section |
| `⌘F` | Search files |
| `⌘⌫` | Delete selected (with confirmation) |
| `⌘Z` | Undo last action |
| `Space` | QuickLook preview |
| `Enter` | Open file location |
| `Esc` | Cancel / Close modal |

### Illustrations

Cleanify uses custom illustrations to create emotional connection:

1. **Empty State:** Friendly character (abstract geometric owl) holding a magnifying glass — "No duplicates found! Your files are unique."

2. **Progress:** Animated character arranging files into neat piles — represents organization in progress

3. **Success:** Character with broom, sparkles around — celebration after cleanup completion

4. **Warning:** Soft-warning illustration for large file warnings — not alarming, informative

5. **Onboarding:** Step-by-step illustrations for first-time setup explaining privacy architecture

---

## Menu Bar Component

### Implementation Requirements

Cleanify MUST be a menu bar application. It is not a dock-only app.

#### Menu Bar Behavior

1. **Icon Placement**
   - App icon appears in system menu bar (right side, next to time)
   - Icon is always visible regardless of Dock settings
   - Icon uses template image for automatic light/dark adaptation

2. **Menu Bar Dropdown**

   ```
   ┌────────────────────────────────────┐
   │  Cleanify                    ◉ 78% │
   ├────────────────────────────────────┤
   │  📊 Dashboard                     │
   │  🔍 Scan Now                       │
   ├────────────────────────────────────┤
   │  Recent Activity                   │
   │  • 3 duplicates found             │
   │  • 2 dormant projects detected    │
   │  • Cleanup: 1.2GB recoverable      │
   ├────────────────────────────────────┤
   │  ⚙️ Settings                       │
   │  ❓ Help                           │
   │  🚪 Quit                           │
   └────────────────────────────────────┘
   ```

3. **Progress Display**
   - When scanning, show circular progress around menu bar icon
   - Percentage in tooltip on hover
   - Current file being scanned in dropdown

4. **Notifications**
   - Use system notification center
   - Include app icon in notifications
   - Action buttons in notifications: "View", "Dismiss", "Snooze"

#### Background Operation

- App runs in background when window is closed
- Continues monitoring in background
- Accessible only via menu bar when not running main window
- No Dock icon by default (optional in settings)

---

## Theme Support

Cleanify supports three theme modes: Light, Dark, and System.

### Light Mode

| Element | Value |
|---------|-------|
| **Background** | `#F5F5F7` |
| **Surface** | `#FFFFFF` |
| **Text Primary** | `#1D1D1F` |
| **Text Secondary** | `#86868B` |
| **Divider** | `#D1D1D6` |
| **Accent** | `#0A84FF` |

### Dark Mode

| Element | Value |
|---------|-------|
| **Background** | `#1D1D1F` |
| **Surface** | `#2C2C2E` |
| **Text Primary** | `#F5F5F7` |
| **Text Secondary** | `#98989D` |
| **Divider** | `#38383A` |
| **Accent** | `#0A84FF` |

### System Mode

- Automatically follows macOS appearance setting
- Updates in real-time when system preference changes
- Uses `@Environment(\.colorScheme)` in SwiftUI

---

## Pricing Strategy

### Value Proposition

Cleanify is positioned as a premium utility justified by:

1. **Privacy Guarantee:** No competitor offers this level of privacy architecture
2. **Time Savings:** Automation that rivals content-aware tools without the risk
3. **Data Security:** Metadata-only approach prevents accidental exposure
4. **Project Protection:** Dormant project detection prevents catastrophic data loss

### Pricing Tiers

#### Individual Plan — $7/week

**Included:**
- All core features (duplicate detection, project preservation, reorganization)
- Background monitoring
- Storage analytics dashboard
- Priority support

#### Professional Plan — $50/month

**Included:**
- Everything in Individual
- Advanced organization schemes
- Scheduled scans with email notifications
- Export audit logs
- Multi-disk support (up to 4 disks)
- Priority feature requests

#### Team Plan — $15/user/month (min 5 users)

**Included:**
- Everything in Professional
- Team dashboard (shared cleanup goals)
- Centralized policy management
- Team audit logs
- Slack/Discord integration
- Dedicated support

### Value Demonstration (Non-Salesy)

Cleanify does not use aggressive sales tactics. Instead:

1. **Free Trial:** 14-day full-feature trial, no credit card
2. **Transparent Value:** Each feature page explains exactly what it does and why it's worth the price
3. **ROI Calculator:** "See how much time Cleanify saves you" — estimate hours saved per month based on file count
4. **Comparison:** Side-by-side with competitors showing privacy advantage
5. **Testimonials:** Real user stories, not actors

### Payment Model

- In-app purchases via App Store (where possible) or direct purchase
- No subscription required — lifetime license option: $199
- Educational discount: 50% off for students/faculty

---

## Competitor Analysis

### Current Market Landscape

| App | Privacy Approach | Strengths | Weaknesses |
|-----|------------------|----------|-------------|
| **CleanMyMac X** | Reads file contents | Feature-rich | Privacy concerns, scans everything |
| **CCleaner** | Cloud-assisted | Speed | Sends data to servers |
| **Gemini 2** | Content-aware duplicate detection | Excellent duplicates | Reads everything, no privacy option |
| **Disk Drill** | Reads file contents | Recovery features | Privacy invasive |
| **DupeGuru** | Hash-based | Open source | No UI polish, basic detection |
| **Sense** | Content-aware | Speed | Full content access |

### Cleanify's Differentiation

1. **100% Metadata-Only**
   - No competitor operates this way
   - Creates unique trust position

2. **Smart Duplicate Detection**
   - Outperforms hash-based (dupeguru) through quality scoring
   - Outperforms content-based (gemini) through transparency

3. **Project Preservation**
   - No competitor has dormant project detection
   - Prevents accidental deletion of valuable code

4. **Menu Bar Integration**
   - Most competitors are dock-based
   - Cleanify provides constant presence without Dock clutter

### Positioning Statement

> "Every other cleanup tool reads your files. Cleanify reads your files' fingerprints instead—and it's smarter because of it."

---

## Development Roadmap

### Phase 1: Foundation (Months 1-3)

**Goal:** Core metadata extraction and basic UI

- [ ] Implement metadata extraction pipeline using native frameworks
- [ ] Build SQLite database for file index
- [ ] Create menu bar component with progress indicator
- [ ] Implement basic file scanner (metadata only)
- [ ] Build main window with sidebar navigation
- [ ] Implement theme support (Light/Dark/System)
- [ ] Set up project structure and CI/CD

**Milestone:** Alpha build with basic scanning and menu bar presence

### Phase 2: Core Features (Months 4-6)

**Goal:** Duplicate detection and project preservation

- [ ] Implement duplicate detection with quality scoring
- [ ] Build recommendation engine with natural language output
- [ ] Implement project indicator detection
- [ ] Build dormant project classification
- [ ] Create preview panels with QuickLook integration
- [ ] Implement audit logging system

**Milestone:** Beta build with functional duplicate and project detection

### Phase 3: Reorganization (Months 7-9)

- [ ] Build reorganization engine
- [ ] Implement organization schemes (Date, Type, Project, Hybrid)
- [ ] Create preview-before-execution UI
- [ ] Implement reversible moves with undo capability
- [ ] Build cleanup suggestions engine
- [ ] Add background monitoring with notifications

**Milestone:** Feature-complete beta with reorganization capabilities

### Phase 4: Polish (Months 10-12)

- [ ] Complete UI animations and micro-interactions
- [ ] Implement custom illustrations
- [ ] Build onboarding flow with privacy explanation
- [ ] Complete Settings panel (File Kind Selector)
- [ ] Optimize performance for 100K+ files
- [ ] Security audit and penetration testing

**Milestone:** Public Beta with polished UI

### Phase 5: Launch (Month 13+)

- [ ] App Store submission
- [ ] Launch marketing materials
- [ ] User feedback incorporation
- [ ] First feature update based on user requests

---

## Appendix

### A. Privacy Policy Summary

- 100% local operation, zero network transmission
- No telemetry, no crash reporting, no analytics
- No cloud dependencies
- All processing on-device
- User data never leaves user's machine

### B. Security Measures

- App Sandbox enabled
- No network entitlements
- Encrypted local database
- Memory-safe metadata handling
- Audit log for all file access

### C. Supported macOS Versions

- macOS 13.0 (Ventura) and later
- Apple Silicon and Intel supported

### D. File Type Coverage

Full support for all macOS-recognized file types via UTType framework, including:
- All system-defined types
- All third-party UTI declarations
- Custom/unknown types handled gracefully

---

## Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | April 2026 | Cleanify Team | Initial specification |

---

*This specification serves as the authoritative source for Cleanify development. All implementation decisions should align with the "See Nothing, Know Everything" philosophy.*